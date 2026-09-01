// src/worker.js
import { Worker,Job } from "bullmq";
import { queueConnection } from "./config/queue.js";
import { config } from "./config/env.js";

console.log(
  "🧑‍🍳 Background Kitchen Worker Container successfully initialized...",
);

// =========================================================================
// ✉️  1. EMAIL WORKER: Monitors the 'EmailNotificationQueue' spindle
// =========================================================================
export const emailWorker = new Worker(
  "EmailNotificationQueue",
  async (job: Job): Promise<{success:boolean,processedAt:String}> => {
    const { email, type } = job.data as {email:string,type:string};

    // 🟢 SILENCE LOGS DURING AUTOMATED TESTS
    if (config.node_env !== "test") {
      console.log(`[🔵 ACTIVE] Chef grabbed job #${job.id}...`);
    }

    console.log(
      `[🔵 ACTIVE] Chef grabbed job #${job.id} | Task type: "${type}" for client: ${email}`,
    );

    // 🪵 THE FAKE OVEN SIMULATION (3-Second Network Delay)
    await new Promise((resolve) => setTimeout(resolve, 3000));

    if (type === "welcome") {
      console.log(
        `✉️  SUCCESS: Welcome activation email dispatched cleanly to user:  (${email})`,
      );
    }

    return { success: true, processedAt: new Date().toISOString() };
  },
  {
    connection: queueConnection,
    concurrency: 5,
  },
);

// =========================================================================
// 📢 2. POST WORKER: Monitors the 'PostCreatedQueue' spindle
// =========================================================================
export const postWorker = new Worker(
  "PostCreatedQueue",
  async (job: Job): Promise<{success:boolean,processedAt:string}> => {
    // Extract parameters passed from your Express controller payload safely
    const { title, type } = job.data as {title:string,type:string};
    // 🟢 SILENCE LOGS DURING AUTOMATED TESTS
    if (config.node_env !== "test") {
      console.log(`[🔵 ACTIVE] Chef grabbed job #${job.id}...`);
    }

    console.log(
      `[🔵 ACTIVE] Chef grabbed job #${job.id} | Event: "${type}" for post title: "${title}"`,
    );

    // 🪵 THE FAKE OVEN SIMULATION (3-Second Database Processing Delay)
    await new Promise((resolve) => setTimeout(resolve, 3000));

    // ALIGNED CHECK: Verifies against the 'create-post' string passed by your controller
    if (type === "create-post") {
      console.log(
        `📢 LOG TRACE: Post titled "${title}" successfully processed and distributed to feed index pools.`,
      );
    }

    return { success: true, processedAt: new Date().toISOString() };
  },
  {
    connection: queueConnection,
    concurrency: 5, // Process up to 5 post logging jobs simultaneously in parallel
  },
);

// =========================================================================
//  Traps for Granular Console Auditing Logs
// =========================================================================

// Email Queue Listeners
emailWorker.on("completed", (job:Job, result:any) => {
  console.log(`[🟢 EMAIL COMPLETED] Job #${job.id} resolved metrics:`, result);
});

emailWorker.on("failed", (job:Job|undefined, error:Error) => {
  console.error(`[🔴 EMAIL FAILED] Job #${job?.id||"unknown"} crashed out:`, error.message);
});

// Post Queue Listeners
postWorker.on("completed", (job:Job, result:any) => {
  console.log(`[🟢 POST COMPLETED] Job #${job.id} resolved metrics:`, result);
});

postWorker.on("failed", (job:Job|undefined, error:Error) => {
  console.error(`[🔴 POST FAILED] Job #${job?.id||"unknown"} crashed out:`, error.message);
});
