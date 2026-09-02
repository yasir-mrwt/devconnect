import assert from "node:assert";
import { before, after, test } from "node:test";
import supertest from "supertest";
import jwt from "jsonwebtoken";
import app from "../src/app.js";
import pool from "../src/config/db.js";
import { config } from "../src/config/env.js";
import { emailWorker, postWorker } from "../src/worker.js";
import { emailQueue, postQueue } from "../src/queues/email.queue.js";
import redisClient from "../src/utils/redis.js";


//global variables
const user = {
  email: `broski-${Date.now()}@gmail.com`,
  password: "broski123",
};
const secondUser = {
  email: `second-${Date.now()}@gmail.com`,
  password: "broski123",
};
let refreshToken:string;
let accessToken:string;
let secondAccessToken:string;
let savedPostId:string;
let postIds:string[] = [];
let commentId:string;
const post = {
  title: "dummy data testing",
  content: "testing post creation end point",
  tags: ["test", "dummy"],
};
const comment = {
  comment: "testing comment here",
};

//this block would run in start before all code
before(async () => {
  //register user successfully
  await supertest(app).post("/api/v1/auth/register").send(user).expect(201);
});

//test case to not register user
test("/api/v1/auth/register - should not register user", async () => {
  const response = await supertest(app).post("/api/v1/auth/register").send({
    email: "noemail",
    password: "tt4455",
  });
  assert.strictEqual(response.statusCode, 400);
  assert.strictEqual(response.body.success, false);
});

// The duplicate-email contract must remain a conflict, not a generic server error.
test("/api/v1/auth/register - should return 409 for duplicate email", async () => {
  const response = await supertest(app).post("/api/v1/auth/register").send(user);
  assert.strictEqual(response.statusCode, 409);
  assert.strictEqual(response.body.success, false);
});

//login user successfully
test("/api/v1/auth/login - should login user", async () => {
  const response = await supertest(app).post("/api/v1/auth/login").send(user);
  refreshToken = response.body.data.refresh_token;
  accessToken = response.body.data.access_token;
  assert.strictEqual(response.statusCode, 200);
  assert.strictEqual(response.body.success, true);
  // Public auth responses must never expose stored credentials or session columns.
  assert.strictEqual("password" in response.body.data.user, false);
  assert.strictEqual("refresh_token" in response.body.data.user, false);
});

//test case to not login user
test("/api/v1/auth/login - should not login user invalid email", async () => {
  const response = await supertest(app).post("/api/v1/auth/login").send({
    email: "noemail",
    password: "tt4455",
  });
  assert.strictEqual(response.statusCode, 400);
  assert.strictEqual(response.body.success, false);
});

//test case to get new access token successfully
test("/api/v1/auth/refresh - should return a new access token", async () => {
  const response = await supertest(app).post("/api/v1/auth/refresh").send({
    refresh_token: refreshToken,
  });
  assert.strictEqual(response.statusCode, 200);
  assert.strictEqual(response.body.success, true);
  assert.ok(response.body.data.newAccessToken);
  assert.strictEqual("user" in response.body.data, false);
});

//test case to pass missing header and fail the new access token generation
test("/api/v1/auth/refresh - should not return a new access token due to missing refresh token ", async () => {
  const newToken = "";
  const response = await supertest(app)
    .post("/api/v1/auth/refresh")
    .set("Authorization", `Bearer ${newToken}`);
  assert.strictEqual(response.statusCode, 400);

  assert.strictEqual(response.body.success, false);
});

//test case for creating post
test("/api/v1/posts - creating a post successfully", async () => {
  //seeding data to be used for pagination
  const seedPosts = [
    { title: "Post Alpha", content: "Content One", tags: ["tech"] },
    { title: "Post Beta", content: "Content Two", tags: ["news"] },
    { title: "Post Gamma", content: "Content Three", tags: ["coding"] },
  ];

  for (const element of seedPosts) {
    const response = await supertest(app)
      .post("/api/v1/posts")
      .send(element)
      .set("Authorization", `Bearer ${accessToken}`);
    postIds.push(response.body.data.id);
    savedPostId = response.body.data.id;
    assert.strictEqual(response.statusCode, 201);
    assert.strictEqual(response.body.success, true);
  }
});

//test case for creating post without authorization header will fail
test("/api/v1/posts - creating a post without header", async () => {
  const response = await supertest(app).post("/api/v1/posts").send(post);
  assert.strictEqual(response.statusCode, 401);
  assert.strictEqual(response.body.success, false);
});

//test case for pagination end points public end point
test("/api/v1/posts - get post according to page and offset number", async () => {
  const response = await supertest(app).get("/api/v1/posts?page=1&limit=5");
  assert.strictEqual(response.statusCode, 200);
  assert.ok(Array.isArray(response.body.data));
  assert.ok(response.body.data.length <= 5);
  assert.strictEqual(response.body.success, true);
});

test("/api/v1/posts - normalizes invalid pagination safely", async () => {
  const response = await supertest(app).get(
    "/api/v1/posts?page=invalid&limit=1000",
  );
  assert.strictEqual(response.statusCode, 200);
  assert.strictEqual(response.body.page, 1);
  assert.strictEqual(response.body.limit, 100);
});

//get posts for specific tag Names
test("/api/v1/posts/tags/:id - should give the posts for this specific tag ", async () => {
  const response = await supertest(app).get("/api/v1/posts/tags/tech");

  assert.strictEqual(response.statusCode, 200);
  assert.strictEqual(response.body.success, true);
});

//test to create comment to a specific post successfully
test("/api/v1/posts/:id/comments - create comment successfully", async () => {
  const response = await supertest(app)
    .post(`/api/v1/posts/${savedPostId}/comments`)
    .send(comment)
    .set("Authorization", `Bearer ${accessToken}`);
  commentId = response.body.data.id;
  assert.strictEqual(response.statusCode, 201);
  assert.strictEqual(response.body.success, true);
});

//get comments for a specific post using postid
test("/api/v1/posts/:id/comments - should give the comments for specific post", async () => {
  const response = await supertest(app).get(
    `/api/v1/posts/comments/${savedPostId}`,
  );
  assert.strictEqual(response.statusCode, 200);
  assert.strictEqual(response.body.success, true);
});

//testing if it would get comments for a missing/wrong  post id - should fail
test("/api/v1/posts/:id/comments -should fail due to missing  or wrong post id", async () => {
  const newPost = "ca984c10-fbf4-4cea-a8b5-54b6d794aeb0";
  const response = await supertest(app).get(`/api/v1/posts/comments/${newPost}`);
  assert.strictEqual(response.statusCode, 404);
  assert.strictEqual(response.body.success, false);
});
// A valid second user proves the ownership guard, unlike an invalid JWT test.
test("another user cannot delete the owner's comment", async () => {
  await supertest(app).post("/api/v1/auth/register").send(secondUser).expect(201);
  const loginResponse = await supertest(app)
    .post("/api/v1/auth/login")
    .send(secondUser)
    .expect(200);
  secondAccessToken = loginResponse.body.data.access_token;

  const response = await supertest(app)
    .delete(`/api/v1/posts/comments/${commentId}`)
    .set("Authorization", `Bearer ${secondAccessToken}`);
  assert.strictEqual(response.statusCode, 403);
  assert.strictEqual(response.body.success, false);
});

//delete comment for a specific post
test("/api/v1/posts/comments/:id - delete a specific comment for a post using comment id", async () => {
  const response = await supertest(app)
    .delete(`/api/v1/posts/comments/${commentId}`)
    .set("Authorization", `Bearer ${accessToken}`);
  assert.strictEqual(response.statusCode, 200);
  assert.strictEqual(response.body.success, true);
});

test("another user cannot delete the owner's post", async () => {
  const response = await supertest(app)
    .delete(`/api/v1/posts/${savedPostId}`)
    .set("Authorization", `Bearer ${secondAccessToken}`);
  assert.strictEqual(response.statusCode, 403);
  assert.strictEqual(response.body.success, false);
});

//delete post by post id
test("/api/v1/posts/:id - delete specific post for authenticated user", async () => {
  const response = await supertest(app)
    .delete(`/api/v1/posts/${savedPostId}`)
    .set("Authorization", `Bearer ${accessToken}`);
  assert.strictEqual(response.statusCode, 200);
  assert.strictEqual(response.body.success, true);
});

// This separately verifies authentication rejection; ownership is tested above.
test("/api/v1/posts/:id - invalid token should fail", async () => {
  const mockUserToken =
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjYxNmU4Y2E5LWQyNTktNGYzOS04OGI1LTcwYWFhYzk1YTg0NyIsImlhdCI6MTc4NzAzMTUxMCwiZXhwIjoxNzg3NjM2MzEwfQ.IclMNZuwccLCUaCusRoA4TQs8RnmnbrI0sMfnNpEAZc";
  const response = await supertest(app)
    .delete(`/api/v1/posts/${savedPostId}`)
    .set("Authorization", `Bearer ${mockUserToken}`);
  assert.strictEqual(response.statusCode, 401);
  assert.strictEqual(response.body.success, false);
});

//test case to logout user
test("/api/v1/auth/logout -should logout user", async () => {
  const response = await supertest(app)
    .post("/api/v1/auth/logout")
    .set("Authorization", `Bearer ${accessToken}`);

  assert.strictEqual(response.statusCode, 200);
  assert.strictEqual(response.body.success, true);
});

//test case to fail logout user by passing missing headers
test("/api/v1/auth/logout - should not logout no authorization header", async () => {
  const response = await supertest(app).post("/api/v1/auth/logout");
  assert.strictEqual(response.statusCode, 401);
  assert.strictEqual(response.body.success, false);
});

test("protected routes should reject an expired access token", async () => {
  const expiredToken = jwt.sign(
    { id: "00000000-0000-4000-8000-000000000000" },
    config.access_token,
    { expiresIn: -1 },
  );
  const response = await supertest(app)
    .post("/api/v1/auth/logout")
    .set("Authorization", `Bearer ${expiredToken}`);
  assert.strictEqual(response.statusCode, 401);
  assert.strictEqual(response.body.success, false);
});

//app should return the AppError ensuring the brand new centralized Error class
test("/api/v1/test-anything-no-route - test the error middleware", async () => {
  const response = await supertest(app).get("/api/v1/test-anything-no-route");
  assert.strictEqual(response.body.success, false);
  assert.strictEqual(response.statusCode, 404);
  assert.strictEqual(response.body.status, "fail");
});

//this part would run after all the code is executed
after(async () => {
  console.log("🧼 Initializing automated test architecture tear-down...");

  try {
    // 1. Close background Worker connection tunnels
    if (emailWorker) await emailWorker.close();
    if (postWorker) await postWorker.close();

    // 2. 🟢 NEW: Close Producer Queue connection tunnels
    if (emailQueue) await emailQueue.close();
    if (postQueue) await postQueue.close();

    // 3. 🟢 NEW: Disconnect the core Redis cache client connection socket line
    if (redisClient) await redisClient.quit();

    // 4. Run your clean relational database deletions
    await pool.query(
      `delete from devconnect.comments where user_id = (select id from devconnect.users where email = $1);`,
      [user.email],
    );
    await pool.query(
      `delete from devconnect.post_tags where post_id in (select id from devconnect.posts where user_id = (select id from devconnect.users where email = $1));`,
      [user.email],
    );
    await pool.query(
      `delete from devconnect.posts where user_id = (select id from devconnect.users where email = $1);`,
      [user.email],
    );
    await pool.query(
      `delete from devconnect.users where email = any($1::text[]);`,
      [[user.email, secondUser.email]],
    );

    // 5. Close the PostgreSQL pool connection link cleanly
    await pool.end();

    console.log(
      "📥 All infrastructure sockets disconnected cleanly. Test cycle finalized.",
    );
  } catch (error: unknown) {
    if(error instanceof Error){
    console.error("⚠️ Cleanup Hook Error:", error.message);}
  }
});
