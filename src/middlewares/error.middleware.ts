import { config } from "../config/env.js";
import { AppError } from "../utils/AppError.js";
import { Request, Response, NextFunction } from "express"
import { ZodError } from "zod"

const handleZodError = (params:ZodError) => {
  const zodError = Object.values(params.flatten().fieldErrors).join(" | ");
  return new AppError(zodError, 400);
};

const handlePostgresError = (params:any) => {
  return new AppError("postgres cant have duplicated keys", 409);
};
const JwtError = (rawError:any) => {
  let message = "invalid token spotted access cant be granted";
  if (rawError.name === "TokenExpiredError") {
    message = "token expired try to get a new token to access data";
  }
  return new AppError(message, 401);
};

export const globalErrorMiddleware = (err:any, req:Request, res:Response, next:NextFunction) => {
  err.statusCode = err.statusCode || 500;
  err.status = err.status || "error";

  if (err.name === "ZodError") {
    err = handleZodError(err);
  }
  if (err.code === "23505") {
    err = handlePostgresError(err);
  }

  if (err.name === "JsonWebTokenError" || err.name === "TokenExpiredError") {
    err = JwtError(err);
  }
  if (config.node_env === "development") {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
      stack: err.stack,
      status: err.status,
      error: err,
    });
  }
  if (err.isOperational) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
      status: err.status,
    });
  }
  console.log("critical error spottted", err);
  return res.status(500).json({
    success: false,
    message: "error spotted at server end ",
    status: "error",
  });
};
