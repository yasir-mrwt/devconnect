import {
  insertPost,
  insertTag,
  insertPostTags,
  getPostWithCommentsCount,
  getPostByTagsFilter,
  deletePost,
  getPostOwner,
  deletePostTags,
  addCommentToPost,
  checkPost,
  deleteComment,
  checkComment,
  deleteCommentForPost,
  getAllComments,
  Post,
  JoinedTagRow,
  CommentsRow,
  JoinedPostRow
} from "../models/post.models.js";
import pool from "../config/db.js";
import redisClient from "../utils/redis.js";
import { AppError } from "../utils/AppError.js";
import { PostContract } from "../schemas/posts.schema.js";

export interface CreatePostServiceResponse { 
  success: boolean;
  postId: string,
  message:string

}

export async function insertPostWithTagsService(payload: PostContract, userId: string): Promise<CreatePostServiceResponse | null> {
  const client = await pool.connect();
  try {
    await client.query("BEGIN;");
    const result = await insertPost(client, payload.title, payload.content, userId);
    if (result) {
      const post_id = result.id;

      for (const all of payload.tags) {
        const allTags = await insertTag(client, all);
        if (allTags) {
          const tag_id = allTags.id;
          await insertPostTags(client, post_id, tag_id);
        }
      }
    
    await client.query("COMMIT;");
    const staleFeedKey = await redisClient.keys("posts:feed:*");
    if (staleFeedKey.length > 0) {
      await redisClient.del(staleFeedKey);
    }
    return {postId: result.id, success: true, message: "post created successfully"};
    }
return null  } catch (error: unknown) {
    await client.query("ROLLBACK;");
    throw error;
  } finally {
    client.release();
  }
}

//getting all post through pagination
export async function getAllposts(limit:number, offset:number):Promise< JoinedPostRow[]|null>{
  const pageNumber = offset / limit + 1;
  const cacheKey = `posts:feed:page:${pageNumber}:limit:${limit}`;
  const cacheData = await redisClient.get(cacheKey);
  if (cacheData) {
    return JSON.parse(cacheData);
  }
  const result = await getPostWithCommentsCount(limit, offset);
  if (result.length === 0) {
    throw new AppError("error while getting posts", 404);
  }
  await redisClient.set(cacheKey, JSON.stringify(result), "EX", 300);

  return result;
}
//get posts by tag name through params
export async function getPostByTagService(tagName:string):Promise<JoinedTagRow[]|null> {
  const result = await getPostByTagsFilter(tagName);
  if (!result) {
    throw new AppError("error while getting post by tag name", 400);
  }
  return result;
}
//delete a single post for a specific user
export interface DeletePostContract { 
  success: boolean,
  message: string,
  postId:string
}
export async function deletePostService( userId:string,postId:string):Promise<DeletePostContract|null> {
  const client = await pool.connect();
  try {
    await client.query("BEGIN;");
    const post = await getPostOwner(client, postId) as {user_id:string}|null;

    if (!post) {
      throw new AppError(`no post found with this id: ${postId}`, 404);
    }
    if (post.user_id !== userId) {
      throw new AppError(
        `user:${userId} cant got someone else post:${postId}`,
        403,
      );
    }
    const deletePostTagsValue = await deletePostTags(client, postId);
    const deleteComments = await deleteCommentForPost(client, postId);
    const result = await deletePost(client, postId, userId);
    if (result) {
      await client.query("COMMIT;");
      const staleFeedKey = await redisClient.keys(`posts:feed:*`);
      if (staleFeedKey.length > 0) {
        await redisClient.del(staleFeedKey);
      }
      return { postId: result.id, success: true, message: "post deleted Successfully" };
    }return null
  } catch (error:unknown) {
    await client.query("ROLLBACK;");
    throw error;
  } finally {
    await client.release();
  }
}

//get all comments on a post
export async function getAllCommentsService(postId: string): Promise<CommentsRow[] | null> {
  const ifPost = await checkPost(postId);
  if (!ifPost) {
    throw new AppError(` no post found with you given post id:${postId}`, 404);
  }
  const cacheKey = `posts:comments:post:${postId}`;
  const cacheData = await redisClient.get(cacheKey);
  if (cacheData) {
    return JSON.parse(cacheData);
  }
  const result = await getAllComments(postId);
  if (result.length === 0) {
    throw new AppError("no comments found for this post", 404);
  }
  await redisClient.set(cacheKey, JSON.stringify(result), "EX", 300);
  return result;
}

//adding comment to a post using post and user id
export async function addCommentService(content:string, postId:string, userId:string):Promise<CommentsRow|null> {
  const ifPost = await checkPost(postId);
  if (!ifPost) {
    throw new AppError(`no post found with this id: ${postId}`, 404);
  }
  const staleComments = await redisClient.keys(`posts:comments:*`);
  if (staleComments.length > 0) {
    await redisClient.del(staleComments);
  }
  const result = await addCommentToPost(content, postId, userId);
  return result;
}

export async function deleteCommentService(commentId:string, userId:string):Promise<CommentsRow|null> {
  const ifComment = await checkComment(commentId);
  if (!ifComment) {
    throw new AppError(`no comment found with this id: ${commentId}`, 404);
  }
  if (ifComment.user_id !== userId) {
    throw new AppError(
      `user cant delete someone else comment - unauthorized`,
      403,
    );
  }
  const staleComments = await redisClient.keys(`posts:comments:*`);
  if (staleComments.length > 0) {
    await redisClient.del(staleComments);
  }
  const result = await deleteComment(commentId, userId);
  return result;
}
