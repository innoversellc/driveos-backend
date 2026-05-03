import { Injectable, Scope, Inject, UnauthorizedException } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { PrismaClient } from '@prisma/client';
import { PrismaClientManager } from './prisma-client-manager.service';
import { TenantRequest } from '../common/types/tenant-request.type';

/**
 * TenantPrismaService
 *
 * Servicio con scope REQUEST — se crea una instancia nueva por cada request HTTP.
 * Entrega el PrismaClient correcto basado en el schoolId inyectado
 * por el TenantMiddleware en el request.
 *
 * USO en cualquier servicio existente:
 *
 *   // Antes (single-tenant):
 *   constructor(private prisma: PrismaService) {}
 *   async list() { return this.prisma.student.findMany(); }
 *
 *   // Después (multi-tenant):
 *   constructor(private tenant: TenantPrismaService) {}
 *   async list() {
 *     const db = await this.tenant.db();
 *     return db.student.findMany();
 *   }
 */
@Injectable({ scope: Scope.REQUEST })
export class TenantPrismaService {
  private _client: PrismaClient | null = null;

  constructor(
    private readonly manager: PrismaClientManager,
    @Inject(REQUEST) private readonly request: TenantRequest,
  ) {}

  /**
   * Devuelve el PrismaClient del Supabase project de la escuela actual.
   * El schoolId viene del TenantMiddleware que leyó el dominio del request.
   *
   * Se cachea internamente — múltiples llamadas a db() en la misma request
   * devuelven siempre el mismo cliente sin ir al manager de nuevo.
   */
  async db(): Promise<PrismaClient> {
    if (this._client) return this._client;

    const schoolId = this.request.schoolId;

    if (!schoolId) {
      throw new UnauthorizedException(
        'No se pudo identificar la escuela. ' +
        'Asegúrate de que el dominio esté registrado en el sistema.',
      );
    }

    this._client = await this.manager.getClientForSchool(schoolId);
    return this._client;
  }

  /**
   * Acceso directo al schoolId del request actual.
   * Útil para incluirlo en logs o validaciones adicionales.
   */
  get schoolId(): string {
    if (!this.request.schoolId) {
      throw new UnauthorizedException('schoolId no disponible en este contexto');
    }
    return this.request.schoolId;
  }

  /**
   * Info de la escuela inyectada por el TenantMiddleware.
   */
  get school() {
    return this.request.school;
  }
}
