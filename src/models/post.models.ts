import pool from "../config/db.js";
import { PoolClient, QueryResult} from "pg"

export interface Post { 
  id: string,
  title: string,
  content: string,
  user_id: string,
  created_at:Date
}
export async function insertPost(client:PoolClient, title:string, content:string, userId:string):Promise<Post|null> {
  try {
    const result :QueryResult<Post>= await client.query(
      `insert into devconnect.posts(title,content,user_id) values($1,$2,$3)  returning *;`,
      [title, content, userId],
    );
    return result.rows[0] || null;
  } catch (error: unknown) {
    if (error instanceof Error) {
      console.error("error while inserting post", error.message);
    }
    throw error;
  }
}
export interface TagRow { 
  id: string,
  name:string
}
export async function insertTag(client: PoolClient, name: string): Promise<TagRow | null> {
  try {
    const response: QueryResult<TagRow> = await client.query(
      `insert into devconnect.tags(name) values($1) on conflict(name) do update set name=excluded.name returning *;`,
      [name],
    );
    return response.rows[0] || null;
  }
  catch (error: unknown) {
    if (error instanceof Error) {
      console.error("error while inserting tag", error.message);
    }
    throw error;
  }
}

export interface PostTagRow { 
  id: string,
  user_id: string,
  post_id:string
}
export async function insertPostTags(client:PoolClient, post_id:string, tag_id:string): Promise<PostTagRow | null> {
  try {
    const result: QueryResult<PostTagRow> = await client.query(
      `insert into devconnect.post_tags(post_id,tag_id) values($1,$2) returning *;`,
      [post_id, tag_id],
    );

    return result.rows[0] || null;
  } catch (error: unknown) {
    if (error instanceof Error) {
      console.error("error while inserting post tag", error.message);
    }
    throw error;
  }
}

export interface JoinedPostRow extends Post{ 
  author_email: string,
total_comments:number
}
export async function getPostWithCommentsCount(limit:number, offset:number): Promise<JoinedPostRow[]> {
  try {
    const result:QueryResult<JoinedPostRow> = await pool.query(
      `SELECT 
        p.id, 
        p.title, 
        p.content, 
        p.created_at,
        u.email AS author_email, --  1. Grab the user's email from joined table
        COUNT(c.id) AS total_comments --  2. Count how many comments match this post ID
      FROM devconnect.posts p
      LEFT JOIN devconnect.users u ON p.user_id = u.id --  3. Link user table
      LEFT JOIN devconnect.comments c ON p.id = c.post_id --  4. Link comments table
      GROUP BY p.id, u.email --  5. Squash duplicates back into single post IDs
      ORDER BY p.created_at DESC
      LIMIT $1 OFFSET $2; --  6. Safe variable injection constraints
`,
      [limit, offset],
    );
    return result.rows;
  } catch (error: unknown) {
    if (error instanceof Error) {
      console.error("error while getting all posts", error);
    }
    throw error;
  }
}

export interface JoinedTagRow extends Post { 
  post_id: string,
  post_title: string,
  content: string,
  creation_date:Date,
  tag_name:string,
}
export async function getPostByTagsFilter(tagName:string):Promise<JoinedTagRow[]> {
  try {
    const result:QueryResult<JoinedTagRow>= await pool.query(
      `
      select
      p.title as post_title,
      p.content as content,
      p.id as post_id,
      p.created_at as creation_data,
      t.name as tag_name
      from devconnect.posts p
      inner join devconnect.post_tags pt on p.id=pt.post_id
      inner join devconnect.tags t on pt.tag_id=t.id
      where t.name=$1
      order by p.created_at desc;`,
      [tagName],
    );
    return result.rows;
  } catch (error:unknown) {
    if (error instanceof Error) {
      console.error("error while getting post by tag name ", error.message);
    }
    throw error;
  }
}

//while deleting post firstly we need to remove the post link from post_tags so no tag refer to that post again
export async function deletePostTags(client:PoolClient, postId:string):Promise<boolean> {
  try {
    const result:QueryResult = await client.query(
      `delete from devconnect.post_tags where post_id=$1;`,
      [postId],
    );
    return result.rowCount?result.rowCount>0:false;
  } catch (error: unknown) {
    if (error instanceof Error) {
      console.error(error);
    }
    throw error;
  }
}
//delete post from post tables
export async function deletePost(client:PoolClient, id:string, userId:string):Promise<Post|null> {
  try {
    const result:QueryResult<Post> = await client.query(
      `delete from devconnect.posts where id=$1 and user_id=$2 returning *;`,
      [id, userId],
    );
    return result.rows [0]|| null;
  } catch (error:unknown) {
    if (error instanceof Error) {

      console.error(error);
    }
    throw error;
  }
}

export interface UserRow { 
  user_id:string
}
//check if the post belongs to the current user or not
export async function getPostOwner(client:PoolClient, id:string):Promise<UserRow|null> {
  try {
    const result:QueryResult<UserRow> = await client.query(
      ` select user_id from devconnect.posts where id=$1;`,
      [id],
    );
    return result.rows[0] || null;
  } catch (error:unknown) {
    if (error instanceof Error) {
      console.error(error);
    }
    throw error;
  }
}
//we must delete childern of the parent first when we are deleting the parent
export async function deleteCommentForPost(client:PoolClient, postId:string):Promise<boolean> {
  try {
    const result: QueryResult = await client.query(
      `delete from devconnect.comments where post_id=$1;`,
      [postId],
    );
    return result.rowCount?result.rowCount>0:false;
  } catch (error: unknown) {
    if (error instanceof Error) { 
      console.error(
        "error while deleting a comment linked to a specific post",
        error.message,
      );
  }
    throw error;
  }
}
export interface CommentsRow { 
  id: string,
  content: string,
  user_id: string,
  post_id: string,
  created_at:Date
}

//model for adding comment on a post
export async function addCommentToPost(content:string, postId:string, userId:string):Promise<CommentsRow|null> {
  try {
    const result:QueryResult<CommentsRow> = await pool.query(
      `insert into devconnect.comments (content,post_id,user_id) 
      values($1,$2,$3) returning *;`,
      [content, postId, userId],
    );
    return result.rows[0] || null;
  } catch (error:unknown) {
    if (error instanceof Error) {
      console.error(error);
    }
    throw error;
  }
}
//check if post exists or not
export async function checkPost(postid:string):Promise<Pick<Post,"id">|null> {
  try {
    const result:QueryResult<Pick<Post,"id">> = await pool.query(
      `select id from devconnect.posts where id=$1;`,
      [postid],
    );
    return result.rows[0] || null;
  } catch (error:unknown) {
    if (error instanceof Error) {
      console.error(error);
    }
    throw error;
  }
}

//get all comments on a post
export async function getAllComments(postId:string):Promise<CommentsRow[]> {
  try {
    const result:QueryResult<CommentsRow> = await pool.query(
      `select * from devconnect.comments where post_id=$1;`,
      [postId],
    );
    return result.rows;
  } catch (error:unknown) {
    if (error instanceof Error) {
      console.error(error);
    }
    throw error;
  }
}

//delete post comment using comment id
export async function deleteComment(commentId:string, userId:string):Promise<CommentsRow|null> {
  try {
    const result :QueryResult<CommentsRow>= await pool.query(
      `delete from devconnect.comments where id=$1 and user_id=$2 returning *;`,
      [commentId, userId],
    );
    return result.rows[0] || null;
  } catch (error) {
    console.error(error);
    throw error;
  }
}

//check if comment exists or not
export async function checkComment(commentId:string):Promise<Pick<CommentsRow, "id" | "user_id">|null > {
  try {
    const result:QueryResult<Pick<CommentsRow, "id" | "user_id"> >  = await pool.query(
      `select id, user_id from devconnect.comments where id=$1;`,
      [commentId],
    );
    return result.rows[0] || null;
  } catch (error:unknown) {
    if (error instanceof Error) {
      console.error(error);
    }
    throw error;
  }
}
