import { Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { TenantPrismaService } from '../../prisma/tenant-prisma.service';
import { normalizePagination } from '../../common/utils/pagination';

@Injectable()
export class UsersService {
  constructor(private tenant: TenantPrismaService) {}

  async list(query: any = {}) {
    const db = await this.tenant.db();
    const { skip, take, page, pageSize } = normalizePagination(query.page, query.pageSize);
    const [items, total] = await db.$transaction([
      (db as any).user.findMany({ skip, take, orderBy: { createdAt: 'desc' } }),
      (db as any).user.count(),
    ]);
    return { items, total, page, pageSize };
  }

  async getById(id: string) {
    const db = await this.tenant.db();
    const item = await (db as any).user.findUnique({ where: { id } });
    if (!item) throw new NotFoundException('Users not found');
    return item;
  }

  async create(dto: any) {
    const db = await this.tenant.db();
    return (db as any).user.create({ data: { id: randomUUID(), ...dto } });
  }

  async update(id: string, dto: any) {
    const db = await this.tenant.db();
    await this.getById(id);
    return (db as any).user.update({ where: { id }, data: dto });
  }

  async remove(id: string) {
    const db = await this.tenant.db();
    await this.getById(id);
    return (db as any).user.delete({ where: { id } });
  }
}
