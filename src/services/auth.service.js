import jwt from "jsonwebtoken";
import { config } from "../config/env.js";

export async function generateAccessToken(id, email) {
  try {
    const token = jwt.sign({ id, email }, config.access_token, {
      expiresIn: "15m",
    });
    return token;
  } catch (error) {
    console.error("error while generating token", error);
    throw error;
  }
}
export async function generateRefreshToken(id) {
  try {
    const token = jwt.sign({ id }, config.refresh_token, { expiresIn: "7d" });
    return token;
  } catch (error) {
    console.error("error while generating token", error);
    throw error;
  }
}
