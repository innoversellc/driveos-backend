import { Module } from '@nestjs/common';
import { StudentPackagesController } from './student-packages.controller';
import { StudentPackagesService } from './student-packages.service';
@Module({ controllers: [StudentPackagesController], providers: [StudentPackagesService], exports: [StudentPackagesService] })
export class StudentPackagesModule {}
