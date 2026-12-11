import prisma from "./lib/prisma.js";
import { Prisma } from "./generated/prisma/client.js";

async function main() {
  try {
    // TEST 1: P2002
    try {
      await prisma.category.create({
        data: { name: "Gaming" }
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2002"
      ) {
        console.log("Kategori sudah ada (P2002)");
      } else {
        throw error;
      }
    }

    // TEST 2: P2025
    try {
      await prisma.category.update({
        where: { id: 999999 },
        data: { description: "Test" }
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2025"
      ) {
        console.log("Kategori tidak ditemukan (P2025)");
      } else {
        throw error;
      }
    }
  } catch (error) {
    console.error("Error tidak terduga:", error);
  } finally {
    await prisma.$disconnect();
  }
}

main();