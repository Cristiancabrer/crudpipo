import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";

const globalParaPrisma = globalThis as typeof globalThis & {
  __prisma?: PrismaClient;
};

function crearClientePrisma(): PrismaClient {
  const cadenaConexion = process.env.DATABASE_URL;
  if (!cadenaConexion) {
    throw new Error("Falta la variable de entorno DATABASE_URL en el archivo .env.");
  }

  const adaptador = new PrismaPg({ connectionString: cadenaConexion });
  return new PrismaClient({ adapter: adaptador });
}

export const prisma = globalParaPrisma.__prisma ?? crearClientePrisma();

if (process.env.NODE_ENV !== "production") {
  globalParaPrisma.__prisma = prisma;
}
