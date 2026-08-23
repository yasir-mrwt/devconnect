import {
  registerUser,
  checkUser,
  saveRefreshToken,
  userRefreshTokenSearch,
  logoutUser,
} from "../models/user.models.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { config } from "../config/env.js";
import { AppError } from "../utils/AppError.js";

export async function registerUserService(email, password) {
  const ifUserExists = await checkUser(email);
  if (ifUserExists) {
    throw new AppError("user already exists try another email", 409);
  }
  const hashedPassword = await bcrypt.hash(password, 10);

  const result = await registerUser(email, hashedPassword);
  return result;
}

export async function loginUserService(email, password) {
  const ifUserExists = await checkUser(email);
  if (!ifUserExists) {
    // Unknown emails and wrong passwords share one response to prevent enumeration.
    throw new AppError("user does not exists with this email", 401);
  }
  if (ifUserExists.refresh_token !== null) {
    throw new AppError("user already logged in", 401);
  }
  const isPassword = await bcrypt.compare(password, ifUserExists.password);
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
export async function saveRefreshTokenService(refreshToken, userId) {
  const result = await saveRefreshToken(refreshToken, userId);
  if (!result) {
    throw new AppError("error while saving refresh token", 500);
  }
  return result;
}
export async function UserRefreshTokenSearchServices(refreshToken) {
  // Verify untrusted input before checking whether the session is active in the DB.
  const decoded = jwt.verify(refreshToken, config.refresh_token);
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

export async function logoutUserService(userId) {
  const result = await logoutUser(userId);
  if (!result) {
    throw new AppError("no user found is revoked");
  }
  return result;
}
