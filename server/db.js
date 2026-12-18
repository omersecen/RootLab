import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';

dotenv.config({ quiet: true });
// Shared Prisma client for database queries.
export const db = new PrismaClient();
