import express from "express";
import prisma from "./lib/prisma.js";
import { Prisma } from "./generated/prisma/client.js";
import {
  createProductSchema,
  updateProductSchema,
} from "./schemas/product.schema.js";
import type { ErrorRequestHandler } from "express";
import { ZodError } from "zod";

const errorHandler: ErrorRequestHandler = (err, req, res, next) => {
  // zod error
  if (err instanceof ZodError) {
    return res.status(400).json({
      success: false,
      message: " Validasi gagal",
      errors: err.issues,
    });
  }

  // prisma error
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === "P2002") {
      return res.status(409).json({
        success: false,
        message: "Data sudah digunakan",
      });
    }

    if (err.code === "P2025") {
      return res.status(404).json({
        success: false,
        message: "Data tidak ditemukan",
      });
    }
}

    // UNKNOWN ERROR
    console.error(err);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }

const app = express();

app.use(express.json());

// =====================================
// GET PRODUCTS
// =====================================

app.get("/products", async (req, res, next) => {
  try {
    // 1. AMBIL QUERY PARAMETERS

    const {
      categoryId: categoryQuery,
      search,
      page,
      limit,
      sortBy: sortQuery,
      order: orderQuery,
    } = req.query;

    // 2. VALIDASI CATEGORY ID

    let categoryId: number | undefined;

    if (categoryQuery !== undefined) {
      if (typeof categoryQuery !== "string") {
        return res.status(400).json({
          success: false,
          message: "categoryId harus satu nilai",
        });
      }

      const parsedCategory = Number(categoryQuery);

      if (!Number.isSafeInteger(parsedCategory) || parsedCategory <= 0) {
        return res.status(400).json({
          success: false,
          message: "categoryId harus angka positif",
        });
      }

      categoryId = parsedCategory;
    }

    // 3. VALIDASI SEARCH

    if (search !== undefined && typeof search !== "string") {
      return res.status(400).json({
        success: false,
        message: "Search harus berupa string",
      });
    }

    const searchName = typeof search === "string" ? search.trim() : "";

    // 4. VALIDASI PAGE

    let currentPage = 1;

    if (page !== undefined) {
      if (typeof page !== "string") {
        return res.status(400).json({
          success: false,
          message: "Page harus berupa angka",
        });
      }

      const parsedPage = Number(page);

      if (!Number.isSafeInteger(parsedPage) || parsedPage < 1) {
        return res.status(400).json({
          success: false,
          message: "Page minimal 1",
        });
      }

      currentPage = parsedPage;
    }

    // 5. VALIDASI LIMIT

    let currentLimit = 10;

    if (limit !== undefined) {
      if (typeof limit !== "string") {
        return res.status(400).json({
          success: false,
          message: "Limit harus berupa angka",
        });
      }

      const parsedLimit = Number(limit);

      if (
        !Number.isSafeInteger(parsedLimit) ||
        parsedLimit < 1 ||
        parsedLimit > 50
      ) {
        return res.status(400).json({
          success: false,
          message: "Limit minimal 1 dan maksimal 50",
        });
      }

      currentLimit = parsedLimit;
    }

    // 6. VALIDASI SORT BY

    let sortBy: "name" | "price" = "name";

    if (sortQuery !== undefined) {
      if (
        typeof sortQuery !== "string" ||
        (sortQuery !== "name" && sortQuery !== "price")
      ) {
        return res.status(400).json({
          success: false,
          message: "SortBy hanya boleh name atau price",
        });
      }

      sortBy = sortQuery;
    }

    // 7. VALIDASI ORDER

    let sortOrder: "asc" | "desc" = "asc";

    if (orderQuery !== undefined) {
      if (
        typeof orderQuery !== "string" ||
        (orderQuery !== "asc" && orderQuery !== "desc")
      ) {
        return res.status(400).json({
          success: false,
          message: "Order hanya boleh asc atau desc",
        });
      }

      sortOrder = orderQuery;
    }

    // 8. MEMBUAT FILTER WHERE

    const where: {
      categoryId?: number;
      name?: {
        contains: string;
        mode: "insensitive";
      };
    } = {};

    if (categoryId !== undefined) {
      where.categoryId = categoryId;
    }

    if (searchName) {
      where.name = {
        contains: searchName,
        mode: "insensitive",
      };
    }

    // 9. MEMBUAT SORTING

    const orderBy =
      sortBy === "price" ? { price: sortOrder } : { name: sortOrder };

    // 10. MENGHITUNG SKIP

    const skip = (currentPage - 1) * currentLimit;

    if (!Number.isSafeInteger(skip)) {
      return res.status(400).json({
        success: false,
        message: "Nomor halaman terlalu besar",
      });
    }

    // 11. QUERY PRISMA

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        orderBy,
        skip,
        take: currentLimit,

        select: {
          id: true,
          name: true,
          price: true,
          stock: true,

          category: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      }),

      prisma.product.count({
        where,
      }),
    ]);

    // 12. RESPONSE

    return res.status(200).json({
      success: true,

      pagination: {
        page: currentPage,
        limit: currentLimit,
        total: total,
        totalPages: Math.ceil(total / currentLimit),
      },

      data: products,
    });
  } catch (error) {
    next(error);
  }
});

app.post("/products", async (req, res, next) => {
  try {
    const validation = createProductSchema.safeParse(req.body);
    if (!validation.success) {
      return next(validation.error)
    }

    // simpan data valid
    const product = await prisma.product.create({
      data: validation.data,
    });

    return res.status(201).json({
      success: true,
      message: "Produk berhasil dibuat",
      data: product,
    });
  } catch (error) {
    next(error);
  }
});

app.patch("/products/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "ID tidak valid",
      });
    }

    const validation = updateProductSchema.safeParse(req.body);

    if (!validation.success) {
      return next(validation.error)
    }

    const product = await prisma.product.update({
      where: { id },
      data: validation.data,
    });

    return res.status(200).json({
      success: true,
      message: "Produk berhasil diperbarui",
      data: product,
    });
  } catch (error) {
    next(error)
  }
});

app.use(errorHandler);

// =====================================
// START SERVER
// =====================================

app.listen(3000, () => {
  console.log("Server running at http://localhost:3000");
});
