// src/queues/email.queue.js
import { Queue } from "bullmq";
import { queueConnection } from "../config/queue.js";

/**
 * THE ORDER TICKET SPINDLE
 * The Cashier (Express Router) spikes metadata slips onto this line in less than 1ms.
 */
export const emailQueue = new Queue("EmailNotificationQueue", {
  connection: queueConnection,
  defaultJobOptions: {
    // 🛡️ BUILT-IN AUTOMATED FAILURE RECOVERY:
    attempts: 3, // If a background task drops frames, retry it up to 3 times automatically
    backoff: {
      type: "exponential",
      delay: 5000, // Wait 5s on failure #1, 10s on failure #2 (Gives APIs time to breathe!)
    },
    removeOnComplete: true, // Clean successful orders out of RAM instantly to save bytes
    removeOnFail: false, // Hold onto failing orders so you can look at the bugs later
  },
});

export const postQueue = new Queue("PostCreatedQueue", {
  connection: queueConnection,
  defaultJobOptions: {
    attempts: 5,
    backoff: {
      type: "exponential",
      delay: 5000,
    },
    removeOnComplete: true,
    removeOnFail: false,
  },
});
