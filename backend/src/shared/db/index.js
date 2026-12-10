import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../../../prisma/db/client.ts";
import { ConflictError } from "../errors/index.js";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
});

export const prisma = new PrismaClient({ adapter });

export async function withSerializableTransaction(operation) {
  for (let attempt = 0; ; attempt += 1) {
    try {
      return await prisma.$transaction(operation, { isolationLevel: "Serializable" });
    } catch (error) {
      if (error.code !== "P2034") throw error;
      if (attempt === 2) throw new ConflictError("Concurrent changes, please try again");
    }
  }
}
