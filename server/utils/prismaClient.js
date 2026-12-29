import { PrismaClient } from "@prisma/client";

// A single shared Prisma instance, reused across the app instead of
// opening a new connection pool per request.
const prisma = new PrismaClient();

export default prisma;
