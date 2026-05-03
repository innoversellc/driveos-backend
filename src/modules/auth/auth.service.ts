import { Injectable, NotFoundException, InternalServerErrorException } from '@nestjs/common';
import { StaffProfilesService } from '../staff-profiles/staff-profiles.service';
@Injectable()
export class AuthService {
  constructor(private staffProfilesService: StaffProfilesService) {}
  async getMe(id: string) {
    try { return await this.staffProfilesService.getById(id); }
    catch (err) {
      if (err instanceof NotFoundException) throw err;
      throw new InternalServerErrorException('Failed to load profile');
    }
  }
}
