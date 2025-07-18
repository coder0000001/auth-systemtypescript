"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authRouter = void 0;
const zod_1 = require("zod");
const trpc_1 = require("../utils/trpc");
const jwt_1 = require("../utils/jwt");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const prisma_1 = __importDefault(require("../utils/prisma"));
const saltRounds = 10;
exports.authRouter = (0, trpc_1.router)({
    register: trpc_1.publicProcedure
        .input(zod_1.z.object({
        username: zod_1.z.string().min(3),
        email: zod_1.z.string().email(),
        password: zod_1.z.string().min(6),
        name: zod_1.z.string().optional()
    }))
        .mutation(async ({ input }) => {
        const { username, email, password, name } = input;
        const existingUser = await prisma_1.default.user.findUnique({
            where: { username }
        });
        if (existingUser) {
            throw new Error('Username already exists');
        }
        const hashedPassword = await bcryptjs_1.default.hash(password, saltRounds);
        // First create the user without a token
        const user = await prisma_1.default.user.create({
            data: {
                username,
                email,
                password: hashedPassword,
                name
            }
        });
        // Now generate token with the actual user ID
        const token = (0, jwt_1.generateToken)({
            id: user.id, // Use the actual created user ID
            username: user.username
        });
        // Update user with the generated token
        await prisma_1.default.user.update({
            where: { id: user.id },
            data: { jwtToken: token }
        });
        return {
            user: {
                id: user.id,
                username: user.username,
                email: user.email,
                name: user.name
            },
            token
        };
    }),
    login: trpc_1.publicProcedure
        .input(zod_1.z.object({
        username: zod_1.z.string().min(3),
        password: zod_1.z.string().min(6)
    }))
        .mutation(async ({ input }) => {
        const { username, password } = input;
        const user = await prisma_1.default.user.findUnique({
            where: { username }
        });
        if (!user) {
            throw new Error('Invalid credentials');
        }
        const passwordMatch = await bcryptjs_1.default.compare(password, user.password);
        if (!passwordMatch) {
            throw new Error('Invalid credentials');
        }
        // Generate new token with user's actual ID
        const token = (0, jwt_1.generateToken)({
            id: user.id,
            username: user.username
        });
        // Update user's token in database
        await prisma_1.default.user.update({
            where: { id: user.id },
            data: { jwtToken: token }
        });
        return {
            user: {
                id: user.id,
                username: user.username,
                email: user.email,
                name: user.name
            },
            token
        };
    })
});
