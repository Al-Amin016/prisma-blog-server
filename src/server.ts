import app from "./app";
import config from "./config";
import { prisma } from "./lib/prisma";


const port = config.port || 3000;

async function main () {
    try {
        await prisma.$connect();
        console.log(`Connect to the database successfully`);

        app.listen(port, () =>{
            console.log(`Server is running PORT : ${port}`);
        })
    } catch (error) {
        console.error(error);
        await prisma.$disconnect();
        process.exit(1)
    }
}
main()