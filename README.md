# devConnect API Platform

An enterprise-grade, highly scalable, and optimized social networking backend platform constructed with Node.js, Express, PostgreSQL, and Redis. Built with an immutable architecture model featuring decoupled layers, custom structural error handling utilities, and high-performance in-memory caching workflows.

---

## ⚡ Core Architecture Pillars & Technical Stack

- **Runtime Engine:** Node.js (ES Modules syntax layout)
- **Application Framework:** Express.js featuring standalone structural route layers
- **Primary Database:** PostgreSQL relational tables storage
- **In-Memory Caching Database:** Redis (High-speed RAM state engine via `ioredis`)
- **Data Input Validation Check Engine:** Zod Schema Verification Middleware
- **Security & Authentication Protocol:** JSON Web Tokens (Asymmetric access/refresh token rotation profiles)
- **Testing Driver Environment:** Native Node.js test runner suite integrated with `supertest` for multi-endpoint integration checks

---

## 🏗️ Design System Blueprint & Data Flow

The platform is designed around strict separation of concerns, eliminating structural database leaks and runtime cross-contamination:

```text
[HTTP Request Stream] 
       │
       ▼
 [Security Gate] ────────► Auth Middleware (JWT Authenticity Verified & Identity Stamped)
       │
       ▼
 [Validation Gate] ──────► Zod Schemas Middleware (Input Sanitized & Body Mapped)
       │
       ▼
 [Controller Handler] ───► Router Action Layer Wrapped inside custom `catchAsync` Utility
       │
       ▼
 [Service Domain] ───────► Pure Business Logic + Cache-Aside Read/Write Interceptions
    ├──► [RAM Layer] ────► Redis Cache Hit Lookup (~1-2ms execution return window)
    └──► [Disk Layer] ───► PostgreSQL Transactional Queries (Triggered strictly on Cache Misses)
```

### 🧠 Advanced Engineering Paradigms Mastered

#### 1. Decoupled Centralized Error Handling Hierarchy
- Custom **`AppError`** package framework extending JavaScript's root `Error` class to dynamically separate client operational failures (`4xx status: fail`) from internal core crashes (`5xx status: error`).
- Complete eradication of local `try/catch` boilerplate across endpoints via a universal high-order functional promise wrapper net (**`catchAsync`**).
- Dynamic polymorphic **`globalErrorHandler`** middleware acting as a downstream collection tank that translates raw library failures (`ZodError` syntax issues, PostgreSQL unique index constraints `23505`, and token expiry signatures like `TokenExpiredError`) into clean uniform JSON schema layouts.
- **Environment Shielding:** Native configuration switches to leak deep stack trace metrics inside a `development` profile while completely obscuring data directories from strangers in `production` and `test` suites.

#### 2. High-Performance Memory Cache-Aside Management
- **Locker Address Namespace System:** Formulated nested key labeling naming conventions using strict colon folder segments (`posts:feed:page:1:limit:10` and `posts:comments:post:uuid`) to eliminate collision states across memory pools.
- **Automatic Counting Countdowns:** Wired explicit Time-To-Live (TTL) strategies utilizing exact `"EX"` modifiers set to 300 seconds (5 minutes) for high-mutation read layers to serve as automated data degradation guards.
- **Transactional State Evictions:** Hardened data modification layers (`INSERT`/`DELETE` operations) to instantly map wildcard prefix patterns using `redisClient.keys("posts:feed:*")` and wipe stale rows completely from RAM via atomic eviction loops.
- **Data Isolation:** Explicit clean scrubbing routines applying the native `delete` keyword on user instances right before network string serialization to strictly mask secure password hashes or background token strings.

---

## 🚦 Application Endpoints Directory

### 🔐 Authentication Module
- `POST /api/v1/auth/register` - Registers unique accounts (Protected by Zod field validations).
- `POST /api/v1/auth/login` - Authenticates keys and handles structural payload mapping (Excludes password hashes).
- `POST /api/v1/auth/refresh` - Rotates expired access tokens using valid secure refresh tokens.
- `POST /api/v1/auth/logout` - Revokes sessions and updates structural authentication columns natively.

### 📝 Posts & Feeds Module
- `POST /api/v1/posts` - Secure relational database transactions attaching posts and multi-tag records.
- `GET /api/v1/posts` - High-speed, normalized paginated feed stream (Redis Cache-Aside accelerated).
- `GET /api/v1/posts/tags/:tagName` - Filters structural posts by relational tags index.
- `DELETE /api/v1/posts/:id` - Transactional deletion removing matching posts, comments, and tag links safely.

### 💬 Comments Feature Module
- `POST /api/v1/posts/:id/comments` - Adds conversational comment rows onto targeted posts (Evicts matching Redis caches).
- `GET /api/v1/posts/comments/:id` - Publicly reads full comment listings per post (RAM optimized via Cache-Aside).
- `DELETE /api/v1/posts/comments/:id` - Deletes specific comment strings with strict verification checks.

---

## 🧪 Verification & Integration Test Coverage

The suite contains **18 highly rigorous end-to-end multi-scenario automated test assertions** verifying security barriers, input schemas, and database transactions:

```bash
# Execute the complete automated integration test suite framework
npm run test
```

---

## 🚀 Execution & Setup Controls

### 📦 Prerequisites
- Node.js environment installed locally.
- Active PostgreSQL relational table engine.
- Docker Desktop client application layer active.

### 🛠️ Local Initialization
```bash
# 1. Install required library dependencies
npm install

# 2. Spin up an isolated high-speed Redis server instance inside Docker RAM
docker run -d --name devconnect-redis -p 6379:6379 redis:alpine

# 3. Startup the development backend lifecycle server
npm run dev
```
