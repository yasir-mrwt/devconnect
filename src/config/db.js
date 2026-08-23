import { config } from "./env.js";
import pg from "pg";

export const pool = new pg.Pool({
  port: config.dbport,
  user: config.dbuser,
  password: config.dbpassword,
  host: config.dbhost,
  access_token: config.access_token,
  refresh_token: config.refresh_token,
  database: config.dbname,
});

export default pool;
