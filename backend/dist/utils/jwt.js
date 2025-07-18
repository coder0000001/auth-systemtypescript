"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.verifyToken = exports.generateToken = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
require("dotenv/config");
// Validate environment variables
const JWT_SECRET = process.env.JWT_SECRET;
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '1h';
if (!JWT_SECRET) {
    throw new Error('JWT_SECRET must be defined in .env');
}
const generateToken = (payload) => {
    // Solution 1: Use type assertion
    // Alternative Solution 2: Use a type guard
    const options = {
        expiresIn: isNaN(Number(JWT_EXPIRES_IN))
            ? JWT_EXPIRES_IN
            : Number(JWT_EXPIRES_IN)
    };
    // return jwt.sign(payload, JWT_SECRET, options);
};
exports.generateToken = generateToken;
const verifyToken = (token) => {
    return jsonwebtoken_1.default.verify(token, JWT_SECRET);
};
exports.verifyToken = verifyToken;
