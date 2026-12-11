import prisma from "./lib/prisma.js"

// async function main(){
    
//     try{
//         const created = await prisma.category.create({
//             data:{
//                 name: "Gaming",
//                 description: "Gaming accessories"
//             }
//         })
//         console.log("kategori berhasil dibuat", created)
//         const categories = await prisma.category.findMany()
//         console.log("daftar kategori:", categories)
//     } catch (error){
//         console.log("Gagal membuat kategori", error)
//     } finally {
//         await prisma.$disconnect()
//     }

// }

// async function main(){
//     try {
//         const named = await prisma.category.findUnique({
//             where:{
//                 name: "Gaming"
//             }
//         })
//         console.log(named)
//         const activated = await prisma.category.findFirst({
//             where:{
//                 isActive: true
//             },
//             orderBy:{
//                 name: "asc"
//             }
//         })
//         console.log(activated)
//         const cobaError = await prisma.category.findUnique({
//             where:{
//                 id: 99999
//             }
//         })
//         console.log(cobaError)
//     } catch (err){
//         console.log(err)
//     } finally {
//         await prisma.$disconnect()
//     }
// }


// async function  main() {
//     try{
//         const updateCatg = await prisma.category.update({
//             where:{
//                 name: "Gaming"
//             },
//             data:{
//                 description: "Gaming equipment and accessories"
//             }

//         })

//         console.log("berhasil update:", updateCatg)

//     } catch(err){
//         console.log(err)
//     } finally {
//         await prisma.$disconnect()
//     }
// }

// main()


// async function deletedProduct(){
//     try{
//         const deleted = await prisma.category.delete({
//            where:{
//                name: "Day17-Delete-Test",
//            } 
//         })
//         console.log("berhasil dihapus", deleted)
//     } catch(err){
//         console.log(err)
//     } finally {
//         await prisma.$disconnect()
//     }
// }

// deletedProduct()

async function main(){
    try{
         const named = await prisma.category.findUnique({
            where:{
                name: "Gaming"
            }
        })
        console.log(named)
        // update
        const updateCatg = await prisma.category.update({
            where:{
                name: "Gaming"
            },
            data:{
                description: "Gaming equipment"
            }
            
        })
        console.log("update berhasil", updateCatg)

        // create

         const created = await prisma.category.create({
            data:{
                name: "day17-coba-test2",
                description: "coba coba"
            }
        })
        console.log("kategori berhasil dibuat", created)

          const deleted = await prisma.category.delete({
           where:{
               name: "day17-coba-test2",
           } 
        })
        console.log("berhasil dihapus", deleted)

         const verif = await prisma.category.findUnique({
            where:{
                name: "day17-coba-test2"
            }
        })
        console.log(verif)
    } catch(error){
        console.log("data gagal", error)
    } finally{
        await prisma.$disconnect()
    }
}

main()