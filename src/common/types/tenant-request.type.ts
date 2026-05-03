import { Request } from 'express';

/**
 * Extiende el Request de Express con los campos
 * inyectados por el TenantMiddleware.
 */
export interface TenantRequest extends Request {
  schoolId: string;
  school: {
    id: string;
    name: string;
    slug: string;
    status: string;
    planId: string;
  };
}
