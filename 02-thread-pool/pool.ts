// EXERCISE 1: How many cooks are in the kitchen?
// Starts 8 password-hashing jobs at the SAME time. Each job runs on libuv's thread pool.
// Every job prints how long after the start it finished.
//
// Run it three ways and predict the pattern of finish times BEFORE each run:
//   node 02-thread-pool/pool.ts                          (default pool size)
//   UV_THREADPOOL_SIZE=8 node 02-thread-pool/pool.ts     (8 cooks)
//   UV_THREADPOOL_SIZE=1 node 02-thread-pool/pool.ts     (1 cook)
//
// PREDICTION (default): the 8 jobs finish ______________________

import { pbkdf2 } from "node:crypto";

const JOBS = 8;
const start = Date.now();

for (let i = 1; i <= JOBS; i++) {
  pbkdf2("password", "salt", 300_000, 64, "sha512", () => {
    console.log(`job ${i} done at ${Date.now() - start} ms`);
  });
}

console.log(`all ${JOBS} jobs handed to the kitchen at ${Date.now() - start} ms`);
