export const ROLES = { ADMIN: 'ADMIN', STAFF: 'STAFF' } as const;
export type Role = keyof typeof ROLES;
