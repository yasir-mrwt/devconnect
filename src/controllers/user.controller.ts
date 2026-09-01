import {
  registerUserService,
  loginUserService,
  saveRefreshTokenService,
  UserRefreshTokenSearchServices,
  logoutUserService,
} from "../services/user.services.js";
import {
  generateAccessToken,
  generateRefreshToken,
} from "../services/auth.service.js";
import { catchAsync } from "../utils/catchAsync.js";
import { emailQueue } from "../queues/email.queue.js";
import { Request, Response ,NextFunction} from "express";
import { AppError } from "../utils/AppError.js";

export const registerUserController = catchAsync(async (req:Request, res:Response):Promise<void> => {
  const { email, password } = req.body;
  const result = await registerUserService({email, password});
  if(result)
  {await emailQueue.add("Send-Email-notification", {
    email: result.email,
    type: "welcome",
  });
}
   res.status(201).json({
    success: true,
    message: "Registration successful! Please check your email inbox folder.",
    data: result,
  });
});
export const loginUserController = catchAsync(async (req:Request, res:Response,next:NextFunction):Promise<void> => {
  const { email, password } = req.body;
  const result = await loginUserService({email, password});
  if (!result) { 
    return next(new AppError("invalid input fields",401))
  }

  const accessToken = await generateAccessToken(result.id, result.email);
  const refreshToken = await generateRefreshToken(result.id);
  await saveRefreshTokenService({refresh_token:refreshToken}, result.id);
   res.status(200).json({
    success: true,
    message: "user logged in successfully",
    data: {
      refresh_token: refreshToken,
      access_token: accessToken,
      user: result,
    },
  });
});

export const generateNewAccessTokenController = catchAsync(async (req:Request, res:Response):Promise<void> => {
  const refreshToken = req.body.refresh_token;
  const result = await UserRefreshTokenSearchServices(refreshToken);

  const newAccessToken = await generateAccessToken(result.id, result.email);
   res.status(200).json({
    success: true,
    message: "new access token generated successfully",
    // Refresh responses should not echo the stored refresh token or session row.
    data: { newAccessToken },
  });
});
export const logoutuserController = catchAsync(async (req: Request, res: Response,next:NextFunction): Promise<void> => {
  if (!req.user) { 
    return next(new AppError("User not authenticated", 401));
  }
  const userId = req.user.id;
  const result = await logoutUserService(userId);
  if (!result) { 
    return next(new AppError("failed to logout",401))
  }

   res.status(200).json({
    success: true,
    message: `user ${result.email} logged out successfully`,
  });
});
