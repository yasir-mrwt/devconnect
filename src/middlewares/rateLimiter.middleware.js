import redisClient from "../utils/redis.js";
import redisStore from "rate-limit-redis";
import rateLimit from "express-rate-limit";

const customKeyGenerator = (req) => {
  if (process.env.NODE_ENV === "test") {
    return `test-bypass-${Math.random()}-${Date.now()}`;
  }
  return req.ip;
};

export const globalLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: customKeyGenerator,
  store: new redisStore({
    sendCommand: (...args) => redisClient.call(...args),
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
  store: new redisStore({
    sendCommand: (...args) => redisClient.call(...args),
    prefix: "rl:auth:",
  }),
  message: {
    success: false,
    message:
      "Too many login attempts from this IP, please try again after 15 minutes.",
  },
});
