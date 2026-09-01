import {Redis} from "ioredis";
import { config } from "../config/env.js";

const redisClient = new Redis(config.redis_url || "redis://127.0.0.1:6379");

redisClient.on("connect", () => {
  console.log("connected to redis successfully ");
});

redisClient.on("error", (error:any) => {
  console.log("error while connecting to redis", error);
});

export default redisClient;

//docker start devconnect-redis   to run redis
