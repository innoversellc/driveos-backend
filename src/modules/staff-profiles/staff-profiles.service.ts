import { Injectable, NotFoundException } from '@nestjs/common';
import { TenantPrismaService } from '../../prisma/tenant-prisma.service';
@Injectable()
export class StaffProfilesService {
  constructor(private tenant: TenantPrismaService) {}
  async list() {
    const db = await this.tenant.db();
    return db.staffProfile.findMany({ orderBy: { createdAt: 'desc' } });
  }
  async getById(id: string) {
    const db = await this.tenant.db();
    const profile = await db.staffProfile.findUnique({ where: { id } });
    if (!profile) throw new NotFoundException('Staff profile not found');
    return profile;
  }
  async update(id: string, dto: any) {
    const db = await this.tenant.db();
    await this.getById(id);
    return db.staffProfile.update({ where: { id }, data: dto });
  }
}
