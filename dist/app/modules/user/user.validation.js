"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const zod_1 = __importDefault(require("zod"));
const schema = zod_1.default.object({
    name: zod_1.default.string({ error: "Name is required" }).trim().min(1, "Name is required"),
    profile: zod_1.default.string().optional(),
    status: zod_1.default.enum(["active", "blocked"]).default("active"),
    email: zod_1.default.email({ error: "A valid email is required" }),
    password: zod_1.default.string({ error: "Password is required" }).min(1, "Password is required"),
});
const create = zod_1.default.object({
    body: schema
});
// const update = z.object({
//     body:schema.partial()
// })
const userValidationSchema = {
    create
};
exports.default = userValidationSchema;
