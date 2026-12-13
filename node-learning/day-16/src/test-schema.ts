import {
    createProductSchema,
    updateProductSchema
} from "./schemas/product.schema.js"

// TEST CREATE
const create = createProductSchema.safeParse({
  name: "Gaming Mouse",
  sku: "MOU-001",
  price: 150000,
  stock: 20,
  categoryId: 1  
});
console.log("CREATE:", create)

// TEST UPDATE
const update = updateProductSchema.safeParse({
    price: 200000
})

console.log("UPDATE:", update)

// TEST UPDATE KOSONG
const emptyUpdate = updateProductSchema.safeParse({})

console.log("EMPTY UPDATE:", emptyUpdate);