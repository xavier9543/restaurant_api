import { Role } from '@prisma/client';

export interface JwtPayload {
  id: string;
  fullName: string;
  email: string;
  role: Role;
}