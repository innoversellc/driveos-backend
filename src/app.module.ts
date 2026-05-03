import { Module, NestModule, MiddlewareConsumer } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

// ── Multi-tenant core ──────────────────────────────────────
import { TenantModule } from './prisma/tenant.module';
import { TenantMiddleware } from './common/middleware/tenant.middleware';

// ── Módulos existentes (sin cambios internos aún) ──────────
import { AuthModule } from './modules/auth/auth.module';
import { StudentsModule } from './modules/students/students.module';
import { InstructorsModule } from './modules/instructors/instructors.module';
import { PackagesModule } from './modules/packages/packages.module';
import { BookingsModule } from './modules/bookings/bookings.module';
import { PaymentsModule } from './modules/payments/payments.module';
import { AvailabilityModule } from './modules/availability/availability.module';
import { ScheduleModule } from './modules/schedule/schedule.module';
import { EmailModule } from './modules/email/email.module';
import { ContactsModule } from './modules/contacts/contacts.module';
import { AuditModule } from './modules/audit/audit.module';
import { ServicesModule } from './modules/services/services.module';
import { ExtrasModule } from './modules/extras/extras.module';
import { StaffProfilesModule } from './modules/staff-profiles/staff-profiles.module';
import { StudentPackagesModule } from './modules/student-packages/student-packages.module';
import { PublicModule } from './modules/public/public.module';

// ── Módulos nuevos SaaS ────────────────────────────────────
import { MasterModule } from './modules/master/master.module';
import { ProvisioningModule } from './modules/provisioning/provisioning.module';
import { SchoolSettingsModule } from './modules/school-settings/school-settings.module';

@Module({
  imports: [
    // Variables de entorno — disponibles en toda la app
    ConfigModule.forRoot({ isGlobal: true }),

    // ✅ Multi-tenant core — PRIMERO, antes de cualquier módulo de negocio
    TenantModule,

    // ── Módulos de negocio existentes ───────────────────────
    AuthModule,
    StudentsModule,
    InstructorsModule,
    PackagesModule,
    BookingsModule,
    PaymentsModule,
    AvailabilityModule,
    ScheduleModule,
    EmailModule,
    ContactsModule,
    AuditModule,
    ServicesModule,
    ExtrasModule,
    StaffProfilesModule,
    StudentPackagesModule,
    PublicModule,

    // ── Módulos nuevos SaaS ─────────────────────────────────
    MasterModule,
    ProvisioningModule,
    SchoolSettingsModule,
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(TenantMiddleware)
      .exclude(
        // Rutas del panel maestro — usan SuperAdminGuard, no tenant middleware
        { path: 'master', method: 0 },       // RequestMethod.ALL = 0
        { path: 'master/(.*)', method: 0 },

        // Rutas de auth del super admin
        { path: 'auth/master-login', method: 0 },

        // Health check
        { path: 'health', method: 0 },
      )
      .forRoutes('*'); // Aplicar a todas las demás rutas
  }
}
