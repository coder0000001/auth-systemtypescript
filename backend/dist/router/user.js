"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.userRouter = void 0;
const zod_1 = require("zod");
const trpc_1 = require("../utils/trpc");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const prisma_1 = __importDefault(require("../utils/prisma"));
const saltRounds = 10;
exports.userRouter = (0, trpc_1.router)({
    getProfile: trpc_1.protectedProcedure
        .query(async ({ ctx }) => {
        const user = await prisma_1.default.user.findUnique({
            where: { id: ctx.user.id },
            select: {
                id: true,
                username: true,
                email: true,
                name: true
            }
        });
        if (!user) {
            throw new Error('User not found');
        }
        return user;
    }),
    updateProfile: trpc_1.protectedProcedure
        .input(zod_1.z.object({
        name: zod_1.z.string().optional(),
        email: zod_1.z.string().email().optional()
    }))
        .mutation(async ({ input, ctx }) => {
        const { name, email } = input;
        if (email) {
            const existing = await prisma_1.default.user.findFirst({
                where: {
                    email,
                    NOT: { id: ctx.user.id }
                }
            });
            if (existing) {
                throw new Error('Email already in use');
            }
        }
        const updatedUser = await prisma_1.default.user.update({
            where: { id: ctx.user.id },
            data: {
                name: name !== undefined ? name : undefined,
                email: email !== undefined ? email : undefined
            },
            select: {
                id: true,
                username: true,
                email: true,
                name: true
            }
        });
        return updatedUser;
    }),
    changePassword: trpc_1.protectedProcedure
        .input(zod_1.z.object({
        currentPassword: zod_1.z.string().min(6),
        newPassword: zod_1.z.string().min(6)
    }))
        .mutation(async ({ input, ctx }) => {
        const { currentPassword, newPassword } = input;
        const user = await prisma_1.default.user.findUnique({
            where: { id: ctx.user.id }
        });
        if (!user) {
            throw new Error('User not found');
        }
        const passwordMatch = await bcryptjs_1.default.compare(currentPassword, user.password);
        if (!passwordMatch) {
            throw new Error('Current password is incorrect');
        }
        const hashedPassword = await bcryptjs_1.default.hash(newPassword, saltRounds);
        await prisma_1.default.user.update({
            where: { id: ctx.user.id },
            data: { password: hashedPassword }
        });
        return { success: true };
    })
});
