import prisma from "./lib/prisma.js";

async function main() {
  try {
    const categories = await prisma.category.findMany();

    console.log("Daftar kategori:", categories);
  } catch (error) {
    console.error("Gagal mengambil kategori:", error);
  } finally {
    await prisma.$disconnect();
  }
}

main();