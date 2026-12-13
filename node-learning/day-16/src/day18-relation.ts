import prisma from "./lib/prisma.js"

async function main() {
    try{
        const included = await prisma.product.findMany({
            include: {
                category: true
            }
        })
        console.log(included)

        const selected = await prisma.product.findMany({
            select:{
                id: true,
                name: true,
                price: true,
                stock: true,
                category:{
                    select: {
                        name: true
                    }
                }
            }
        })

        console.log(selected)

    } catch(err){
        console.log(err)
    } finally {
        await prisma.$disconnect()
    }
}

main()