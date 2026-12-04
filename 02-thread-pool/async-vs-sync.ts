// EXERCISE 2: Same work, async vs sync.
// A "heartbeat" timer tries to print every 100 ms. Then we hash a password 4 times,
// first with the async API (runs in the kitchen), then with the Sync API (runs on the waiter).
//
// Run:  node 02-thread-pool/async-vs-sync.ts
// PREDICTION: during the async hashing the heartbeat ______; during the sync hashing it ______

import { pbkdf2, pbkdf2Sync } from "node:crypto";
import { promisify } from "node:util";

const pbkdf2Async = promisify(pbkdf2);
const start = Date.now();
const t = () => `${String(Date.now() - start).padStart(5)} ms`;

const heartbeat = setInterval(() => console.log(`${t()}  ♥ heartbeat (event loop is free)`), 100);

async function main() {
  console.log(`${t()}  --- async: 4 hashes on the thread pool ---`);
  await Promise.all([1, 2, 3, 4].map(() => pbkdf2Async("password", "salt", 300_000, 64, "sha512")));
  console.log(`${t()}  async done`);

  await new Promise((r) => setTimeout(r, 300)); // let a few heartbeats through

  console.log(`${t()}  --- sync: 4 hashes on the main thread ---`);
  for (let i = 0; i < 4; i++) pbkdf2Sync("password", "salt", 300_000, 64, "sha512");
  console.log(`${t()}  sync done`);

  await new Promise((r) => setTimeout(r, 300));
  clearInterval(heartbeat);
}

main();
