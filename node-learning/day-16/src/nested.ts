import prisma from "./lib/prisma.js";

async function main() {
  try {
    const product = await prisma.product.create({
      data: {
        name: "Meja Laptopqu",
        sku: "MJL-001",
        price: 2800000,
        stock: 15,

        category: {
          connect: {
            id: 1,
          },
        },
      },
      include: {
        category: true,
      },
    });
    console.log("kategori berhasil dibuat", product);

  } catch (error) {
    console.log("Gagal membuat kategori", error);
  } finally {
    await prisma.$disconnect();
  }
}

main();
