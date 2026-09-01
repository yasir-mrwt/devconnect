import redisClient from "../utils/redis.js";
import redisStore from "rate-limit-redis";
import rateLimit from "express-rate-limit";
import { config } from "../config/env.js";
import { Request } from "express"

const customKeyGenerator = (req:Request):string => {
  if (config.node_env === "test") {
    return `test-bypass-${Math.random()}-${Date.now()}`;
  }
  return req.ip||"unknown-ip";
};

export const globalLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: customKeyGenerator,
  validate: { keyGeneratorIpFallback: false },
  store: new redisStore({
    sendCommand: (command:string,...args:string[]) => redisClient.call(command,...args)as any,
    prefix: "rl:global:",
  }),
  message: {
    success: false,
    message:
      "Too many requests from this IP, please try again after 15 minutes.",
  },
});

export const authLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: customKeyGenerator,
  validate: { keyGeneratorIpFallback: false },
  store: new redisStore({
    sendCommand: (command:string,...args:string[]) => redisClient.call(command,...args)as any,
    prefix: "rl:auth:",
  }),
  message: {
    success: false,
    message:
      "Too many login attempts from this IP, please try again after 15 minutes.",
  },
});
