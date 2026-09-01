import {
  postSchema,
  deletePostIdSchema,
  commentSchema,
} from "../schemas/posts.schema.js";
import {
  registerUserSchema,
  refreshTokenSchema,
} from "../schemas/user.schema.js";
import { Request,Response,NextFunction} from "express";


export async function registerUserValidation(req:Request, res:Response, next:NextFunction):Promise<void> {
  const result = registerUserSchema.safeParse(req.body);
  if (!result.success) {
    return next(result.error);
  }
  req.body = result.data;
  return next();
}

export async function refreshTokenValidation(req:Request, res:Response, next:NextFunction):Promise<void> {
  const result = refreshTokenSchema.safeParse(req.body);
  if (!result.success) {
    return next(result.error);
  }
  req.body = result.data;
  return next();
}

export async function postValidation(req:Request, res:Response, next:NextFunction):Promise<void> {
  const result = postSchema.safeParse(req.body);
  if (!result.success) {
    return next(result.error);
  }
  req.body = result.data;
  return next();
}

export async function deletePostIdValidation(req:Request, res:Response, next:NextFunction):Promise<void> {
  const result = deletePostIdSchema.safeParse(req.params);
  if (!result.success) {
    return next(result.error);
  }
  req.params.id = result.data.id;
  return next();
}

export async function commentValidation(req:Request, res:Response, next:NextFunction):Promise<void> {
  const result = commentSchema.safeParse(req.body);
  if (!result.success) {
    return next(result.error);
  }
  req.body = result.data;
  return next();
}
