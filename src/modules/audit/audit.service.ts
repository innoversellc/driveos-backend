import { Injectable } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { TenantPrismaService } from '../../prisma/tenant-prisma.service';
@Injectable()
export class AuditService {
  constructor(private tenant: TenantPrismaService) {}
  async log(userId: string, action: string, entity: string, entityId: string, metadata?: any) {
    const db = await this.tenant.db();
    return db.auditLog.create({ data: { id: randomUUID(), userId, action, entity, entityId, metadata } });
  }
  async list(query: any = {}) {
    const db = await this.tenant.db();
    return db.auditLog.findMany({ orderBy: { createdAt: 'desc' }, take: 100 });
  }
}
