import { Injectable, OnModuleInit, OnModuleDestroy, Logger } from '@nestjs/common';
import { PrismaClient } from '@prisma/master-client';

/**
 * MasterPrismaService
 *
 * Conexión a la base de datos MASTER de InnoverseMedia.
 * Solo guarda el registro de escuelas, dominios, planes y super admins.
 * Nunca guarda datos de alumnos, instructores o pagos de ninguna escuela.
 *
 * Apunta al Supabase project de InnoverseMedia (MASTER_DATABASE_URL).
 */
@Injectable()
export class MasterPrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  private readonly logger = new Logger(MasterPrismaService.name);

  constructor() {
    super({
      datasources: {
        db: {
          url: process.env.MASTER_DATABASE_URL,
        },
      },
      log: process.env.NODE_ENV === 'development'
        ? ['query', 'info', 'warn', 'error']
        : ['warn', 'error'],
    });
  }

  async onModuleInit() {
    try {
      await this.$connect();
      this.logger.log('✅ Master DB conectada (Supabase InnoverseMedia)');
    } catch (error) {
      this.logger.error('❌ Error conectando a la Master DB:', error.message);
      throw error;
    }
  }

  async onModuleDestroy() {
    await this.$disconnect();
    this.logger.log('Master DB desconectada');
  }
}
