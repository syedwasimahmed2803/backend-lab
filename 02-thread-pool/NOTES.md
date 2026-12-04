# 02 — The thread pool (the kitchen)

**Goal (20 min):** explain why "async" doesn't always mean "free", and what `UV_THREADPOOL_SIZE` does.

## Part 1 — Back to the restaurant

On Day 2 the **waiter** was your JavaScript thread and the **kitchen** was "everything else". Now look inside the kitchen. There are two kinds of work back there:

| Kind of work | Who does it | Examples | Limit |
| --- | --- | --- | --- |
| **Network I/O** | The operating system itself | HTTP requests, database queries, sockets | Practically none: thousands at once |
| **Heavy or file work** | libuv's **thread pool**: **4 cooks** by default | `fs.readFile`, `crypto.pbkdf2`, `crypto.scrypt`, `bcrypt` (async), `zlib.gzip`, `dns.lookup` | **4 at a time** unless you change `UV_THREADPOOL_SIZE` |

So "async" means the waiter doesn't do the work. It does **not** mean unlimited: if 100 requests each hash a password, only 4 hashes run at once and the other 96 queue for a cook.

## Part 2 — Exercise 1 (`pool.ts`): count the cooks

8 hashing jobs start at the same moment.

- **Default (4 cooks):** jobs finish in **two waves**. The first 4 finish together, then the next 4 finish about one job-length later. The 2nd wave waited for a free cook.
- **`UV_THREADPOOL_SIZE=8`:** on a Mac with 8 or more CPU cores, all 8 finish together in **one wave**.
- **`UV_THREADPOOL_SIZE=1`:** one cook, so jobs finish **one by one**, like a staircase.

The catch: more cooks only help if there are enough **stoves (CPU cores)**. With 8 threads on a 2-core machine, all 8 jobs share 2 cores and finish together, but no sooner than with 4 threads. For CPU-heavy work, a pool bigger than your core count gains nothing.

Check your cores: `sysctl -n hw.ncpu` on a Mac.

## Part 3 — Exercise 2 (`async-vs-sync.ts`): the heartbeat

A timer tries to print a heartbeat every 100 ms.

- **Async hashing (`pbkdf2`):** the heartbeat keeps beating. The cooks hash in the kitchen while the waiter stays free.
- **Sync hashing (`pbkdf2Sync`):** the heartbeat **stops** for ~500 ms, then resumes. The waiter is hashing himself, exactly like the napkin-folding loop on Day 2.

Same work, same CPU time. The only difference is **who** does it, and that decides whether your whole server freezes.

## Part 4 — Why this matters at work

- A login endpoint using `bcrypt.hashSync` freezes every request for the whole server while it hashes. Always use the async version in request handlers.
- Even with the async version, a burst of logins can fill the 4 cooks, and then **file reads and DNS lookups also queue** behind the hashes, because they share the same pool. That shows up as mysterious slowness in unrelated endpoints.
- Fixes: raise `UV_THREADPOOL_SIZE` (set it as an environment variable before the process starts, up to your core count for CPU work), rate-limit expensive endpoints, or move heavy CPU work to worker threads or a separate service.

## Check yourself

1. Is a Postgres query limited by the 4-thread pool? (Network I/O or thread pool work?)
2. Why did the default run finish in two waves?
3. Why can `bcrypt.hashSync` in a login route slow down your health check endpoint?
4. Would setting `UV_THREADPOOL_SIZE=64` make 64 hashes finish as fast as 4 on an 8-core Mac? Why not?
