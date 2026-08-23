import {
  postSchema,
  deletePostIdSchema,
  commentSchema,
} from "../schemas/posts.schema.js";
import {
  registerUserSchema,
  refreshTokenSchema,
} from "../schemas/user.schema.js";

export async function registerUserValidation(req, res, next) {
  const result = registerUserSchema.safeParse(req.body);
  if (!result.success) {
    return next(result.error);
  }
  req.body = result.data;
  return next();
}

export async function refreshTokenValidation(req, res, next) {
  const result = refreshTokenSchema.safeParse(req.body);
  if (!result.success) {
    return next(result.error);
  }
  req.body = result.data;
  return next();
}

export async function postValidation(req, res, next) {
  const result = postSchema.safeParse(req.body);
  if (!result.success) {
    return next(result.error);
  }
  req.body = result.data;
  return next();
}

export async function deletePostIdValidation(req, res, next) {
  const result = deletePostIdSchema.safeParse(req.params);
  if (!result.success) {
    return next(result.error);
  }
  req.params.id = result.data.id;
  return next();
}

export async function commentValidation(req, res, next) {
  const result = commentSchema.safeParse(req.body);
  if (!result.success) {
    return next(result.error);
  }
  req.body = result.data;
  return next();
}
