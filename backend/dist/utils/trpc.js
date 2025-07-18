"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.trpc = exports.protectedProcedure = exports.publicProcedure = exports.middleware = exports.router = exports.createContext = void 0;
const server_1 = require("@trpc/server");
const prisma_1 = __importDefault(require("./prisma"));
const jwt_1 = require("./jwt");
const react_query_1 = require("@trpc/react-query");
const createContext = async ({ req, res }) => {
    try {
        const token = req.headers.authorization?.split(' ')[1];
        if (!token)
            return { req, res };
        const decoded = (0, jwt_1.verifyToken)(token);
        const user = await prisma_1.default.user.findUnique({
            where: { id: decoded.userId },
            select: {
                id: true,
                username: true,
                email: true,
                name: true,
                jwtToken: true,
                createdAt: true,
                updatedAt: true
            }
        });
        return user ? { user, req, res } : { req, res };
    }
    catch (error) {
        return { req, res };
    }
};
exports.createContext = createContext;
const t = server_1.initTRPC.context().create({
    errorFormatter({ shape }) {
        return shape;
    },
});
exports.router = t.router;
exports.middleware = t.middleware;
exports.publicProcedure = t.procedure;
const isAuthenticated = (0, exports.middleware)(async ({ ctx, next }) => {
    if (!ctx.user) {
        throw new server_1.TRPCError({ code: 'UNAUTHORIZED', message: 'Not authenticated' });
    }
    return next({
        ctx: {
            user: ctx.user,
        },
    });
});
exports.protectedProcedure = t.procedure.use(isAuthenticated);
exports.trpc = (0, react_query_1.createTRPCReact)();
