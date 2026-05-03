import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
  Logger,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

/**
 * SuperAdminGuard
 *
 * Protege las rutas /master/* del panel maestro de InnoverseMedia.
 * Usa un JWT firmado con MASTER_JWT_SECRET — completamente separado
 * del JWT de las escuelas (que usa TENANT_JWT_SECRET).
 *
 * Solo los SuperAdmin pueden acceder a estas rutas.
 * Un SCHOOL_ADMIN de Tejeda que intente acceder a /master/* recibirá 401.
 */
@Injectable()
export class SuperAdminGuard implements CanActivate {
  private readonly logger = new Logger(SuperAdminGuard.name);

  constructor(private readonly jwtService: JwtService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const token = this.extractToken(request);

    if (!token) {
      throw new UnauthorizedException('Token de super admin requerido');
    }

    try {
      const payload = await this.jwtService.verifyAsync(token, {
        secret: process.env.MASTER_JWT_SECRET,
      });

      // Verificar que el payload tiene el rol correcto
      if (payload.role !== 'SUPER_ADMIN') {
        throw new UnauthorizedException(
          'Solo los super administradores pueden acceder a este recurso',
        );
      }

      // Inyectar el super admin en el request
      request.superAdmin = {
        id: payload.sub,
        email: payload.email,
        name: payload.name,
        role: payload.role,
      };

      return true;
    } catch (error) {
      if (error instanceof UnauthorizedException) throw error;

      this.logger.warn(`Token de super admin inválido: ${error.message}`);
      throw new UnauthorizedException('Token de super admin inválido o expirado');
    }
  }

  private extractToken(request: any): string | null {
    const [type, token] = request.headers.authorization?.split(' ') ?? [];
    return type === 'Bearer' ? token : null;
  }
}
