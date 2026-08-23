import dotenv from "dotenv";
import { fileURLToPath } from "url";
import path from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, "../../.env") });

const allENVs = [
  "PORT",
  "DB_PORT",
  "DB_HOST",
  "DB_PASSWORD",
  "DB_NAME",
  "ACCESS_TOKEN_SECRET",
  "REFRESH_TOKEN_SECRET",
  "DB_USER",
  "NODE_ENV",
  "REDIS_URL",
];

for (const values of allENVs) {
  if (!process.env[values]) {
    throw new Error(
      `envs values are missing please refer to the env file missing value is ${values}`,
    );
  }
  if (
    process.env.REFRESH_TOKEN_SECRET.length < 24 ||
    process.env.ACCESS_TOKEN_SECRET.length < 24
  ) {
    throw new Error("Tokens length cant be less than 24");
  }
  if (process.env.ACCESS_TOKEN_SECRET === process.env.REFRESH_TOKEN_SECRET) {
    throw new Error("Tokens cant be same");
  }
}

export const config = {
  port: process.env.PORT,
  dbport: process.env.DB_PORT,
  dbhost: process.env.DB_HOST,
  dbuser: process.env.DB_USER,
  dbpassword: process.env.DB_PASSWORD,
  dbname: process.env.DB_NAME,
  access_token: process.env.ACCESS_TOKEN_SECRET,
  refresh_token: process.env.REFRESH_TOKEN_SECRET,
  node_env: process.env.NODE_ENV,
  redis_url: process.env.REDIS_URL,
};
