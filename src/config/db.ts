import { config } from "./env.js";
import pg from "pg";

export const pool = new pg.Pool({
  port: Number(config.dbport),
  user: config.dbuser,
  password: config.dbpassword,
  host: config.dbhost,
  database: config.dbname,
});

export default pool;
