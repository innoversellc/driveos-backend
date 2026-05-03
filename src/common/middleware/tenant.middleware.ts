import {
  Injectable,
  NestMiddleware,
  NotFoundException,
  ServiceUnavailableException,
  Logger,
} from '@nestjs/common';
import { Response, NextFunction } from 'express';
import { MasterPrismaService } from '../../prisma/master-prisma.service';
import { TenantRequest } from '../types/tenant-request.type';

/**
 * TenantMiddleware
 *
 * Se ejecuta en CADA request antes de llegar al controller.
 * Lee el dominio del host header, busca la escuela en la master DB,
 * y agrega schoolId + school al objeto request.
 *
 * RUTAS EXCLUIDAS (se manejan aparte):
 *   /master/*  → panel maestro de InnoverseMedia (usa SuperAdminGuard)
 *   /health    → health check
 *
 * REGISTRO en AppModule:
 *   consumer.apply(TenantMiddleware).exclude('/master', '/health').forRoutes('*');
 */
@Injectable()
export class TenantMiddleware implements NestMiddleware {
  private readonly logger = new Logger(TenantMiddleware.name);

  // Cache en memoria simple: domain → school data
  // Para producción con muchas escuelas, cambiar a Redis
  private readonly domainCache = new Map<string, { schoolId: string; school: any; cachedAt: number }>();
  private readonly CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutos

  constructor(private readonly master: MasterPrismaService) {}

  async use(req: TenantRequest, res: Response, next: NextFunction) {
    const host = req.hostname?.toLowerCase().trim();

    if (!host) {
      this.logger.warn('Request sin host header');
      return res.status(400).json({ error: 'Host header requerido' });
    }

    try {
      // 1. Revisar caché en memoria
      const cached = this.domainCache.get(host);
      if (cached && Date.now() - cached.cachedAt < this.CACHE_TTL_MS) {
        req.schoolId = cached.schoolId;
        req.school = cached.school;
        return next();
      }

      // 2. Buscar en master DB
      const domainRecord = await this.master.schoolDomain.findUnique({
        where: { domain: host },
        include: {
          school: {
            select: {
              id: true,
              name: true,
              slug: true,
              status: true,
              planId: true,
            },
          },
        },
      });

      // 3. Validar que existe
      if (!domainRecord) {
        this.logger.warn(`Dominio no registrado: ${host}`);
        return res.status(404).json({
          error: 'Escuela no encontrada',
          message: `El dominio "${host}" no está registrado en DriveOS`,
        });
      }

      // 4. Validar que está activa
      if (domainRecord.school.status === 'SUSPENDED') {
        throw new ServiceUnavailableException(
          `La escuela "${domainRecord.school.name}" está temporalmente suspendida.`,
        );
      }

      if (domainRecord.school.status === 'PROVISIONING') {
        throw new ServiceUnavailableException(
          `La escuela "${domainRecord.school.name}" está siendo configurada. Intenta en unos minutos.`,
        );
      }

      // 5. Inyectar en el request
      const schoolData = {
        id: domainRecord.school.id,
        name: domainRecord.school.name,
        slug: domainRecord.school.slug,
        status: domainRecord.school.status,
        planId: domainRecord.school.planId,
      };

      req.schoolId = domainRecord.schoolId;
      req.school = schoolData;

      // 6. Guardar en caché
      this.domainCache.set(host, {
        schoolId: domainRecord.schoolId,
        school: schoolData,
        cachedAt: Date.now(),
      });

      next();
    } catch (error) {
      if (error instanceof ServiceUnavailableException) {
        return res.status(503).json({ error: error.message });
      }
      this.logger.error(`Error en TenantMiddleware para host "${host}":`, error.message);
      return res.status(500).json({ error: 'Error interno del servidor' });
    }
  }

  /**
   * Invalida el caché de un dominio específico.
   * Llamar cuando se cambia el dominio de una escuela desde el panel maestro.
   */
  invalidateCache(domain: string) {
    this.domainCache.delete(domain);
    this.logger.debug(`Caché invalidado para dominio: ${domain}`);
  }

  /**
   * Invalida todos los dominios de una escuela.
   * Llamar cuando se suspende o activa una escuela.
   */
  invalidateCacheForSchool(schoolId: string) {
    for (const [domain, cached] of this.domainCache.entries()) {
      if (cached.schoolId === schoolId) {
        this.domainCache.delete(domain);
      }
    }
  }
}
