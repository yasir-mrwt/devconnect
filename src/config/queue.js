// src/config/queue.js
import { config } from "./env.js";

/**
 * THE CONNECTION WIRE (ELECTRICITY PLUG)
 * Connects both the cashier spindle and the kitchen chef to Redis RAM.
 */
export const queueConnection = {
  // Uses your clean central env.js matrix to automatically resolve the right host
  host: config.node_env === "test" ? "redis" : "redis",
  port: 6379,
};
