import {z} from "zod"

export const createProductSchema = z.object({
    name: z.string().min(3),
    sku: z.string().min(3),
    price: z.number().positive(),
    stock: z.number().int().nonnegative(),
    categoryId: z.number().int().positive()
})

export const updateProductSchema = createProductSchema
    .partial()
    .refine(
        (data) => Object.keys(data).length > 0,
        { message: "Minimal satu field harus diisi"}
    )