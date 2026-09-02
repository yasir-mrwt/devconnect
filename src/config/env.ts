import dotenv from "dotenv";
import { fileURLToPath } from "url";
import path from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, "../../.env") });
const currentEnv :string= process.env.NODE_ENV || "development";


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
}

const accessToken = process.env.ACCESS_TOKEN_SECRET||" "
const refreshToken=process.env.REFRESH_TOKEN_SECRET||" "
if (
  refreshToken.length < 24 ||
  accessToken.length < 24
) {
  throw new Error("Tokens length cant be less than 24");
}
if (process.env.ACCESS_TOKEN_SECRET === process.env.REFRESH_TOKEN_SECRET) {
  throw new Error("Tokens cant be same");
}
let databaseHost = process.env.DB_HOST || "postgres";
let databaseName = process.env.DB_NAME || "devconnect_db";
let redisURLString = process.env.REDIS_URL || "redis://redis:6379";

if (currentEnv === "test") {
  ((databaseHost = "postgres"),
    (databaseName = "devconnect_db"),
    (redisURLString = "redis://redis:6379"));
}
interface EnvConfiguration{
  port: number| string | undefined,
    dbport: string | undefined,
  dbuser: string | undefined,
  dbname:string|undefined,
  dbpassword: string | undefined,
  access_token: string | " ",
  refresh_token: string|" ",
  dbhost: string,
  node_env: string,
  redis_url:string
        
}

export const config :Readonly<EnvConfiguration>= {
  port: process.env.PORT,
  dbport: process.env.DB_PORT,
  dbuser: process.env.DB_USER,
  dbpassword: process.env.DB_PASSWORD,
  access_token: accessToken,
  refresh_token: refreshToken,
  dbhost: databaseHost,
  dbname: databaseName,
  node_env: currentEnv,
  redis_url: redisURLString,
};
