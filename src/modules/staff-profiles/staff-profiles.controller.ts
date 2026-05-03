import { Controller, Get, Patch, Body, Param, UseGuards } from '@nestjs/common';
import { StaffProfilesService } from './staff-profiles.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
@UseGuards(JwtAuthGuard)
@Controller('staff-profiles')
export class StaffProfilesController {
  constructor(private service: StaffProfilesService) {}
  @Get() list() { return this.service.list(); }
  @Get(':id') getById(@Param('id') id: string) { return this.service.getById(id); }
  @Patch(':id') update(@Param('id') id: string, @Body() dto: any) { return this.service.update(id, dto); }
}
