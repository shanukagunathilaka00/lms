// Role is stored as a plain string column in the database (SQLite doesn't
// support Prisma's native enum type). This file is the single source of
// truth for which values are valid, used in place of importing `Role`
// from '@prisma/client'.

export const ROLES = ['ADMIN', 'TEACHER', 'STUDENT'] as const;
export type Role = (typeof ROLES)[number];

export function isValidRole(value: string): value is Role {
  return (ROLES as readonly string[]).includes(value);
}
