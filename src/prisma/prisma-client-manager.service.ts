import {
  Injectable,
  OnModuleDestroy,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { PrismaClient } from '@prisma/client'; // tenant schema (schema.prisma original)
import { MasterPrismaService } from './master-prisma.service';
import { decrypt } from '../common/utils/crypto';

/**
 * PrismaClientManager
 *
 * Mantiene un pool de conexiones activas, una por cada escuela (Supabase project).
 * Cuando llega una request de tejeda.driveos.app, entrega el PrismaClient
 * que apunta al Supabase project de Tejeda Driving School.
 *
 * Las conexiones se cachean en memoria — no se crean de nuevo en cada request.
 * Al cerrar la app (onModuleDestroy) se desconectan todas.
 */
@Injectable()
export class PrismaClientManager implements OnModuleDestroy {
  private readonly logger = new Logger(PrismaClientManager.name);

  // Map: schoolId → PrismaClient conectado a ese Supabase project
  private readonly clients = new Map<string, PrismaClient>();

  constructor(private readonly master: MasterPrismaService) {}

  /**
   * Devuelve el PrismaClient para una escuela específica.
   * Si ya existe en caché, lo reutiliza.
   * Si no existe, lo crea, conecta y guarda en caché.
   */
  async getClientForSchool(schoolId: string): Promise<PrismaClient> {
    // Cache hit — reutilizar conexión existente
    if (this.clients.has(schoolId)) {
      return this.clients.get(schoolId)!;
    }

    // Buscar la conexión de esta escuela en la Master DB
    const dbRecord = await this.master.schoolDatabase.findUnique({
      where: { schoolId },
      select: {
        databaseUrlEnc: true,
        status: true,
        school: { select: { name: true, status: true } },
      },
    });

    if (!dbRecord) {
      throw new NotFoundException(
        `No se encontró base de datos para la escuela: ${schoolId}`,
      );
    }

    if (dbRecord.status !== 'READY') {
      throw new Error(
        `La base de datos de "${dbRecord.school.name}" no está lista (status: ${dbRecord.status})`,
      );
    }

    if (dbRecord.school.status === 'SUSPENDED') {
      throw new Error(`La escuela "${dbRecord.school.name}" está suspendida`);
    }

    // Desencriptar la connection string del Supabase project de esta escuela
    const databaseUrl = decrypt(dbRecord.databaseUrlEnc);

    // Crear nuevo PrismaClient para este Supabase project
    const client = new PrismaClient({
      datasources: { db: { url: databaseUrl } },
      log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
    });

    await client.$connect();
    this.clients.set(schoolId, client);

    this.logger.debug(
      `Nueva conexión creada para escuela: ${dbRecord.school.name} (${schoolId})`,
    );

    return client;
  }

  /**
   * Invalida y reconecta el cliente de una escuela específica.
   * Útil cuando se cambia la connection string (migración, cambio de plan).
   */
  async refreshClient(schoolId: string): Promise<void> {
    const existing = this.clients.get(schoolId);
    if (existing) {
      await existing.$disconnect();
      this.clients.delete(schoolId);
      this.logger.debug(`Cliente refrescado para escuela: ${schoolId}`);
    }
    // La próxima request lo creará automáticamente
  }

  /**
   * Desconecta todos los clientes al cerrar la app.
   */
  async onModuleDestroy() {
    const disconnections = Array.from(this.clients.entries()).map(
      async ([schoolId, client]) => {
        await client.$disconnect();
        this.logger.debug(`Desconectado cliente de escuela: ${schoolId}`);
      },
    );
    await Promise.all(disconnections);
    this.clients.clear();
  }

  /**
   * Retorna cuántas conexiones activas hay (útil para métricas).
   */
  getActiveConnectionCount(): number {
    return this.clients.size;
  }
}
