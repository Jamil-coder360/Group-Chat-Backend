"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const http_1 = require("http");
const colors_1 = __importDefault(require("colors"));
const app_1 = __importDefault(require("./app"));
const config_1 = require("./app/config");
const prisma_1 = __importDefault(require("./app/config/prisma"));
const socket_app_1 = __importDefault(require("./socket.app"));
let server;
let socketHttpServer;
async function main() {
    try {
        // Database connection
        await prisma_1.default.$connect();
        console.log("Connected to MongoDB successfully!");
        // Express API server
        server = (0, http_1.createServer)(app_1.default);
        server.listen(Number(config_1.config.port), config_1.config.ip, () => {
            console.log(colors_1.default.italic.green.bold(`API Server running on http://${config_1.config.ip}:${config_1.config.port}`));
        });
        // Separate Socket.IO HTTP server
        socketHttpServer = (0, http_1.createServer)();
        (0, socket_app_1.default)(socketHttpServer);
        socketHttpServer.listen(Number(config_1.config.socket_port), config_1.config.ip, () => {
            console.log(colors_1.default.italic.green.bold(`Socket Server running on http://${config_1.config.ip}:${config_1.config.socket_port}`));
        });
    }
    catch (err) {
        console.error("Error starting server:", err);
        await prisma_1.default.$disconnect();
        process.exit(1);
    }
}
main().catch((err) => {
    console.error("Unexpected server error:", err);
    process.exit(1);
});
// Error handling
process.on("unhandledRejection", (err) => {
    console.error("Unhandled rejection:", err);
    server?.close();
    socketHttpServer?.close();
    prisma_1.default.$disconnect().finally(() => process.exit(1));
});
process.on("uncaughtException", (err) => {
    console.error("Uncaught exception:", err);
    server?.close();
    socketHttpServer?.close();
    prisma_1.default.$disconnect().finally(() => process.exit(1));
});
