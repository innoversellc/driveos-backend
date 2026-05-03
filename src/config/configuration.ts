export default () => ({
  port: Number(process.env.PORT ?? 4000),
  database: { url: process.env.DATABASE_URL },
  auth: {
    supabaseUrl: process.env.SUPABASE_URL,
    supabaseJwtSecret: process.env.SUPABASE_JWT_SECRET,
    jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? '1d',
  },
  mail: {
    host: process.env.MAIL_HOST,
    port: Number(process.env.MAIL_PORT ?? 587),
    user: process.env.MAIL_USER,
    pass: process.env.MAIL_PASS,
    from: process.env.MAIL_FROM ?? 'DriveOS <admin@driveos.app>',
  },
  email: { encryptionKey: process.env.EMAIL_ENCRYPTION_KEY ?? 'dev-key-change-32c' },
  business: { timeZone: 'America/New_York', currency: 'USD' },
});
