
import { createServer } from "http";
import initiateSocketServer from "./src/socket.app";
import prisma from "./src/app/config/prisma";

async function main() {
  try {
    await prisma.$connect();

    console.log("Connected to MongoDB successfully!");

    const httpServer = createServer();

    initiateSocketServer(httpServer);

    const PORT = Number(process.env.PORT) || 8005;

    httpServer.listen(PORT, "0.0.0.0", () => {
      console.log(`Socket.IO server running on port ${PORT}`);
    });

    const shutdown = async () => {
      console.log("Shutting down Socket.IO server...");

      httpServer.close(async () => {
        await prisma.$disconnect();
        process.exit(0);
      });
    };

    process.on("SIGTERM", shutdown);
    process.on("SIGINT", shutdown);
  } catch (error) {
    console.error("Socket server startup failed:", error);
    await prisma.$disconnect();
    process.exit(1);
  }
}

main();
