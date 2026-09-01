import { config } from "../config/env.js";
import jwt from "jsonwebtoken";
import { AppError } from "../utils/AppError.js";
import { Request,Response,NextFunction} from "express"

export async function authmiddleware(req:Request, res:Response, next:NextFunction):Promise<void> {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      return next(new AppError("authorization header is required", 401));
    }
    const [schema, token] = authHeader?.split(" ") || [];
    if (schema !== "Bearer" || !token) {
      return next(
        new AppError("Authorization header must be: Bearer <accessToken>", 400),
      );
    }
    const decoded = jwt.verify(token, config.access_token || "") as { id: string; email: string }
    req.user = decoded;
    return next();
  } catch (error:unknown) {
    return next(error);
  }
}
