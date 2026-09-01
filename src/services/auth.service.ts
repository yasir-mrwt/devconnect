import jwt from "jsonwebtoken";
import { config } from "../config/env.js";

export async function generateAccessToken(id:string, email:string) {
  try {
    const token = jwt.sign({ id, email }, config.access_token||"", {
      expiresIn: "15m",
    });
    return token;
  } catch (error: unknown) {
    if(error instanceof Error){
    console.error("error while generating token", error);}
    throw error;
  }
}
export async function generateRefreshToken(id:string) {
  try {
    const token = jwt.sign({ id }, config.refresh_token||"", { expiresIn: "7d" });
    return token;
  } catch (error: unknown) {
    if(error instanceof Error){
    console.error("error while generating token", error);}
    throw error;
  }
}
