import { Controller, Get, Post, Patch, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { StudentPackagesService } from './student-packages.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('student-packages')
export class StudentPackagesController {
  constructor(private service: StudentPackagesService) {}
  @Get()          list(@Query() q: any)                     { return this.service.list(q); }
  @Get(':id')     getById(@Param('id') id: string)          { return this.service.getById(id); }
  @Post()         create(@Body() dto: any)                   { return this.service.create(dto); }
  @Patch(':id')   update(@Param('id') id: string, @Body() dto: any) { return this.service.update(id, dto); }
  @Delete(':id')  remove(@Param('id') id: string)           { return this.service.remove(id); }
}
