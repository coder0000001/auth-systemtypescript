"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.appRouter = void 0;
const trpc_1 = require("../utils/trpc");
const auth_1 = require("./auth");
const user_1 = require("./user");
// Combine all routers into a single app router
exports.appRouter = (0, trpc_1.router)({
    auth: auth_1.authRouter,
    user: user_1.userRouter,
});
