import {
  addCommentService,
  deleteCommentService,
  deletePostService,
  getAllCommentsService,
  getAllposts,
  getPostByTagService,
  insertPostWithTagsService,
} from "../services/post.services.js";
import { catchAsync } from "../utils/catchAsync.js";
import { postQueue } from "../queues/email.queue.js";

export const insertPostTagController = catchAsync(async (req, res) => {
  const { title, content, tags } = req.body;
  const userId = req.user.id;
  const result = await insertPostWithTagsService(title, content, tags, userId);
  await postQueue.add("post-created", {
    title: result.title,
    type: "create-post",
  });

  return res.status(201).json({
    success: true,
    message: "post inserted successfully",
    data: result,
  });
});
export const getAllPostsController = catchAsync(async (req, res) => {
  const rawPage = req.query.page || "1";
  const rawLimit = req.query.limit || "10";
  let page = parseInt(rawPage, 10);
  let limit = parseInt(rawLimit, 10);
  // Normalize and cap pagination before values reach PostgreSQL.
  if (!Number.isInteger(page) || page < 1) page = 1;
  if (!Number.isInteger(limit) || limit < 1) limit = 10;
  limit = Math.min(limit, 100);
  const offset = (page - 1) * limit;
  const result = await getAllposts(limit, offset);

  res.status(200).json({
    success: true,
    message: "post fetched successfully according to the pagination",
    page,
    limit,
    data: result,
  });
});
//getting post through tag name function
export const getPostByTagController = catchAsync(async (req, res) => {
  const tagName = req.params.tagName;
  if (!tagName || tagName === null || typeof tagName !== "string") {
    throw new AppError("Invalid tag name", 401);
  }

  const result = await getPostByTagService(tagName);

  return res.status(200).json({
    success: true,
    message: "posts fetch according to the params",
    data: result,
  });
});

//deleting a specific post for a specific user controller
export const deletePostController = catchAsync(async (req, res) => {
  const postId = req.params.id;
  const userId = req.user.id;
  const result = await deletePostService(postId, userId);

  return res.status(200).json({
    success: true,
    message: `post id: ${postId} for user: ${userId} got deleted successfully`,
  });
});

//get post all comments
export const getPostAllCommentsController = catchAsync(async (req, res) => {
  const postId = req.params.id;
  const result = await getAllCommentsService(postId);
  return res.status(200).json({
    success: true,
    message: "comments fetched successfully",
    data: result,
  });
});

//adding comment to a post controller
export const addCommentController = catchAsync(async (req, res) => {
  const content = req.body.comment;
  const userId = req.user.id;
  const postId = req.params.id;
  const result = await addCommentService(content, postId, userId);

  return res.status(201).json({
    success: true,
    message: "comment added successfully",
    data: result,
  });
});

//controller to delete comment with a given id
export const deleteCommentController = catchAsync(async (req, res) => {
  const commentId = req.params.id;
  const userId = req.user.id;

  const result = await deleteCommentService(commentId, userId);

  return res.status(200).json({
    success: true,
    message: `comment with id: ${commentId} deleted successfully`,
  });
});
