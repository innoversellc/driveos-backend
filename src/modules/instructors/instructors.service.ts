import { Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { TenantPrismaService } from '../../prisma/tenant-prisma.service';
import { normalizePagination } from '../../common/utils/pagination';

@Injectable()
export class InstructorsService {
  constructor(private tenant: TenantPrismaService) {}

  async list(query: any = {}) {
    const db = await this.tenant.db();
    const { skip, take, page, pageSize } = normalizePagination(query.page, query.pageSize);
    const [items, total] = await db.$transaction([
      (db as any).instructor.findMany({ skip, take, orderBy: { createdAt: 'desc' } }),
      (db as any).instructor.count(),
    ]);
    return { items, total, page, pageSize };
  }

  async getById(id: string) {
    const db = await this.tenant.db();
    const item = await (db as any).instructor.findUnique({ where: { id } });
    if (!item) throw new NotFoundException('Instructors not found');
    return item;
  }

  async create(dto: any) {
    const db = await this.tenant.db();
    return (db as any).instructor.create({ data: { id: randomUUID(), ...dto } });
  }

  async update(id: string, dto: any) {
    const db = await this.tenant.db();
    await this.getById(id);
    return (db as any).instructor.update({ where: { id }, data: dto });
  }

  async remove(id: string) {
    const db = await this.tenant.db();
    await this.getById(id);
    return (db as any).instructor.delete({ where: { id } });
  }
}
