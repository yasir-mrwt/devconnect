import {
  registerUserController,
  loginUserController,
  generateNewAccessTokenController,
  logoutuserController,
} from "../controllers/user.controller.js";
import { Router } from "express";
import {
  registerUserValidation,
  refreshTokenValidation,
} from "../middlewares/validation.middleware.js";
import { authmiddleware } from "../middlewares/auth.middleware.js";
import { authLimit } from "../middlewares/rateLimiter.middleware.js";

const userRouter:Router = Router();

userRouter.post(
  "/register",
  authLimit,
  registerUserValidation,
  registerUserController,
);
userRouter.post(
  "/login",
  authLimit,
  registerUserValidation,
  loginUserController,
);
userRouter.post(
  "/refresh",
  refreshTokenValidation,
  generateNewAccessTokenController,
);
userRouter.post("/logout", authmiddleware, logoutuserController);

export default userRouter;
