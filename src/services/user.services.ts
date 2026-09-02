import {
  registerUser,
  checkUser,
  saveRefreshToken,
  userRefreshTokenSearch,
  logoutUser,
  SaveRefreshTokenRow,
  RegisterUserRow,
} from "../models/user.models.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { config } from "../config/env.js";
import { AppError } from "../utils/AppError.js";
import { RegisterUserContract, RefreshTokenContract } from "../schemas/user.schema.js";

export async function registerUserService(payload:RegisterUserContract):Promise<RegisterUserRow|null> {
  const ifUserExists = await checkUser(payload.email);
  if (ifUserExists) {
    throw new AppError("user already exists try another email", 409);
  }
  const hashedPassword = await bcrypt.hash(payload.password, 10);

  const result = await registerUser(payload.email, hashedPassword);
  return result;
}

export async function loginUserService(payload:RegisterUserContract):Promise<RegisterUserRow|null> {
  const ifUserExists = await checkUser(payload.email);
  if (!ifUserExists) {
    // Unknown emails and wrong passwords share one response to prevent enumeration.
    throw new AppError("user does not exists with this email", 401);
  }
  if (ifUserExists.refresh_token !== null) {
    throw new AppError("user already logged in", 401);
  }
  const isPassword = await bcrypt.compare(payload.password, ifUserExists.password);
  if (!isPassword) {
    throw new AppError("wrong password", 409);
  }
  // Expose only the public user fields after authentication succeeds.
  return {
    id: ifUserExists.id,
    email: ifUserExists.email,
    created_at: ifUserExists.created_at,
  };
}
export async function saveRefreshTokenService(payload:RefreshTokenContract, userId: string):Promise<SaveRefreshTokenRow> {
  const result = await saveRefreshToken(payload.refresh_token, userId);
  if (!result) {
    throw new AppError("error while saving refresh token", 500);
  }
  return result;
}
export async function UserRefreshTokenSearchServices(refreshToken:string):Promise<RegisterUserRow> {
  // Verify untrusted input before checking whether the session is active in the DB.
  const decoded = jwt.verify(refreshToken, config.refresh_token) as {id:string,email:string};
  const result = await userRefreshTokenSearch(refreshToken);
  if (!result || result.refresh_token === null) {
    throw new AppError("no refresh token provided", 400);
  }
  if (decoded.id !== result.id) {
    throw new AppError("invalid refresh token", 400);
  }

  return {
    id: result.id,
    email: result.email,
    created_at: result.created_at,
  };
}

export async function logoutUserService(userId:string):Promise<SaveRefreshTokenRow> {
  const result = await logoutUser(userId);
  if (!result) {
    throw new AppError("no user found is revoked",404);
  }
  return result;
}
