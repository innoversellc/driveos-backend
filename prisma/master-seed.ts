/**
 * DriveOS — Master DB Seed
 *
 * Crea los datos iniciales en la master database de InnoverseMedia:
 * - 3 planes de precio (Starter, Professional, Enterprise)
 * - Tejeda Driving School como cliente #1
 * - Super admin para el equipo de InnoverseMedia
 *
 * Ejecutar con: npx ts-node prisma/master-seed.ts
 * O agregar al package.json:
 *   "scripts": { "seed:master": "ts-node prisma/master-seed.ts" }
 */

import { PrismaClient as MasterPrismaClient } from '@prisma/master-client';
import { encrypt } from '../src/common/utils/crypto';
import * as bcrypt from 'bcrypt';

const master = new MasterPrismaClient();

async function main() {
  console.log('🌱 Iniciando seed de la Master DB...\n');

  // ── 1. Crear planes de precio ────────────────────────────────
  console.log('📦 Creando planes...');

  const starterPlan = await master.plan.upsert({
    where: { id: '00000000-0000-0000-0000-000000000001' },
    create: {
      id:                    '00000000-0000-0000-0000-000000000001',
      name:                  'Starter',
      priceOnetime:          3500,
      setupFee:              0,
      hostingMonthly:        100,
      maxStudents:           150,
      maxInstructors:        5,
      includesCustomDomain:  false,
      includesStripe:        false,
      includesMultiLocation: false,
      includesSms:           false,
    },
    update: {},
  });

  const proPlan = await master.plan.upsert({
    where: { id: '00000000-0000-0000-0000-000000000002' },
    create: {
      id:                    '00000000-0000-0000-0000-000000000002',
      name:                  'Professional',
      priceOnetime:          4500,
      setupFee:              0,
      hostingMonthly:        150,
      maxStudents:           null, // ilimitado
      maxInstructors:        null,
      includesCustomDomain:  true,
      includesStripe:        true,
      includesMultiLocation: false,
      includesSms:           false,
    },
    update: {},
  });

  const enterprisePlan = await master.plan.upsert({
    where: { id: '00000000-0000-0000-0000-000000000003' },
    create: {
      id:                    '00000000-0000-0000-0000-000000000003',
      name:                  'Enterprise',
      priceOnetime:          6500,
      setupFee:              0,
      hostingMonthly:        200,
      maxStudents:           null,
      maxInstructors:        null,
      includesCustomDomain:  true,
      includesStripe:        true,
      includesMultiLocation: true,
      includesSms:           true,
    },
    update: {},
  });

  console.log(`  ✅ Starter ($${starterPlan.priceOnetime})`);
  console.log(`  ✅ Professional ($${proPlan.priceOnetime})`);
  console.log(`  ✅ Enterprise ($${enterprisePlan.priceOnetime})\n`);

  // ── 2. Crear Tejeda Driving School como cliente #1 ──────────
  console.log('🏫 Creando Tejeda Driving School (cliente #1)...');

  const tejeda = await master.school.upsert({
    where: { slug: 'tejeda-driving-school' },
    create: {
      name:        'Tejeda Driving School',
      slug:        'tejeda-driving-school',
      ownerName:   'Tejeda Family',
      ownerEmail:  'admin@tejedadrivingschool.com',
      ownerPhone:  '347-271-4811',
      status:      'ACTIVE', // Ya existe, está activa
      planId:      proPlan.id,

      // Branding actual de Tejeda
      branding: {
        create: {
          primaryColor:   '#1a3fbf',
          secondaryColor: '#ffffff',
          heroTitle:      'Aprende a manejar con los mejores',
          heroSubtitle:   'Instructores certificados en el Bronx',
        },
      },

      // Configuración operativa
      settings: {
        create: {
          address:   '424 Grand Concourse',
          city:      'Bronx',
          state:     'NY',
          zip:       '10451',
          phone:     '347-271-4811',
          email:     'admin@tejedadrivingschool.com',
          timezone:  'America/New_York',
          businessHours: {
            mon: '09:00-18:00',
            tue: '09:00-18:00',
            wed: '09:00-18:00',
            thu: '09:00-18:00',
            fri: '09:00-18:00',
            sat: '09:00-15:00',
            sun: 'closed',
          },
        },
      },
    },
    update: {},
    include: { branding: true, settings: true },
  });

  console.log(`  ✅ Escuela: ${tejeda.name} (${tejeda.id})\n`);

  // ── 3. Crear dominio de Tejeda ───────────────────────────────
  console.log('🌐 Registrando dominios de Tejeda...');

  await master.schoolDomain.upsert({
    where: { domain: 'tejeda.driveos.app' },
    create: {
      schoolId:   tejeda.id,
      domain:     'tejeda.driveos.app',
      type:       'SUBDOMAIN',
      isPrimary:  false,
      sslStatus:  'ACTIVE',
    },
    update: {},
  });

  await master.schoolDomain.upsert({
    where: { domain: 'tejedadrivingschool.com' },
    create: {
      schoolId:   tejeda.id,
      domain:     'tejedadrivingschool.com',
      type:       'CUSTOM',
      isPrimary:  true,
      sslStatus:  'ACTIVE',
      dnsVerifiedAt: new Date(),
    },
    update: {},
  });

  console.log('  ✅ tejeda.driveos.app (subdominio)');
  console.log('  ✅ tejedadrivingschool.com (dominio propio)\n');

  // ── 4. Registrar la DB actual de Tejeda ─────────────────────
  // ⚠️  IMPORTANTE: Reemplaza estos valores con los reales del
  // Supabase project actual de Tejeda antes de correr el seed
  console.log('🗄️  Registrando base de datos de Tejeda...');

  const TEJEDA_DATABASE_URL = process.env.TEJEDA_DATABASE_URL || 'REEMPLAZAR_CON_URL_REAL';
  const TEJEDA_DIRECT_URL   = process.env.TEJEDA_DIRECT_URL   || 'REEMPLAZAR_CON_URL_DIRECTA';
  const TEJEDA_PROJECT_REF  = process.env.TEJEDA_PROJECT_REF  || 'REEMPLAZAR_CON_REF';

  if (TEJEDA_DATABASE_URL === 'REEMPLAZAR_CON_URL_REAL') {
    console.log('  ⚠️  TEJEDA_DATABASE_URL no configurada en .env — saltando registro de DB');
    console.log('  ⚠️  Agrega TEJEDA_DATABASE_URL al .env y corre el seed de nuevo\n');
  } else {
    await master.schoolDatabase.upsert({
      where: { schoolId: tejeda.id },
      create: {
        schoolId:             tejeda.id,
        supabaseProjectRef:   TEJEDA_PROJECT_REF,
        region:               'us-east-1',
        databaseUrlEnc:       encrypt(TEJEDA_DATABASE_URL),
        directUrlEnc:         encrypt(TEJEDA_DIRECT_URL),
        status:               'READY',
        migrationStatus:      'COMPLETED',
        lastMigration:        'current',
      },
      update: {},
    });
    console.log(`  ✅ DB registrada y encriptada (project ref: ${TEJEDA_PROJECT_REF})\n`);
  }

  // ── 5. Crear Super Admin ─────────────────────────────────────
  console.log('👤 Creando super admin de InnoverseMedia...');

  const SUPER_ADMIN_EMAIL    = process.env.SUPER_ADMIN_EMAIL    || 'admin@innoversemedia.com';
  const SUPER_ADMIN_PASSWORD = process.env.SUPER_ADMIN_PASSWORD || 'cambiar_en_produccion';
  const SUPER_ADMIN_NAME     = process.env.SUPER_ADMIN_NAME     || 'InnoverseMedia Admin';

  const passwordHash = await bcrypt.hash(SUPER_ADMIN_PASSWORD, 12);

  await master.superAdmin.upsert({
    where: { email: SUPER_ADMIN_EMAIL },
    create: {
      email:        SUPER_ADMIN_EMAIL,
      passwordHash: passwordHash,
      name:         SUPER_ADMIN_NAME,
      isActive:     true,
    },
    update: {},
  });

  console.log(`  ✅ Super admin: ${SUPER_ADMIN_EMAIL}\n`);

  // ── Resumen ──────────────────────────────────────────────────
  console.log('═══════════════════════════════════════');
  console.log('✅ Seed completado exitosamente');
  console.log('═══════════════════════════════════════');
  console.log(`Planes creados:   3`);
  console.log(`Escuelas:         1 (Tejeda Driving School)`);
  console.log(`Dominios:         2`);
  console.log(`Super admins:     1`);
  console.log('═══════════════════════════════════════\n');
}

main()
  .catch((error) => {
    console.error('❌ Error en el seed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await master.$disconnect();
  });
