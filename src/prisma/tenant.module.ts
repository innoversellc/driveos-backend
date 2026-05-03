import { Module, Global } from '@nestjs/common';
import { MasterPrismaService } from './master-prisma.service';
import { PrismaClientManager } from './prisma-client-manager.service';
import { TenantPrismaService } from './tenant-prisma.service';

/**
 * TenantModule
 *
 * Módulo global que expone los tres servicios del sistema multi-tenant.
 * Al marcarlo como @Global(), todos los módulos de la app pueden
 * inyectar MasterPrismaService, PrismaClientManager y TenantPrismaService
 * sin necesidad de importar TenantModule explícitamente.
 *
 * Importar en AppModule una sola vez.
 */
@Global()
@Module({
  providers: [
    MasterPrismaService,
    PrismaClientManager,
    TenantPrismaService,
  ],
  exports: [
    MasterPrismaService,
    PrismaClientManager,
    TenantPrismaService,
  ],
})
export class TenantModule {}
