# 01 — The event loop

**Goal (45 min):** be able to explain, without notes, why Node handles thousands of requests on one thread, and why one slow synchronous function can freeze all of them.

Work in this order: read Part 1, then do exercises 1 → 4, reading each Part of these notes only **after** you've written your prediction and run the exercise.

## Part 1 — The mental model (read first)

Your JavaScript runs on **one thread**. Node keeps that thread busy with a simple loop:

1. **Run all synchronous code** until the call stack is empty.
2. **Drain the microtask queues** completely:
   - the `process.nextTick` queue
   - the promise queue (`.then`, `await` continuations, `queueMicrotask`)
3. **Take the next macrotask** from the event loop's phases, run it, then drain the microtasks again. The main phases, in order:
   - **timers**: `setTimeout` / `setInterval` callbacks whose time is up
   - **poll**: I/O callbacks (network, files), waiting here when there's nothing else to do
   - **check**: `setImmediate` callbacks
   - **close**: `socket.on("close")` and similar
4. Repeat until there's nothing left to do, then the process exits.

Waiting for a database, the network or a file does **not** use your thread: the OS or libuv's thread pool does that work and puts a callback in a queue when it's done. That's why one thread can serve thousands of concurrent requests that mostly *wait*.

The catch: while **your code** runs, nothing else can. A callback in the queue has to wait until the stack is empty.

## Part 2 — Exercise 1 explained (`order.ts`)

You should have seen:

```
1 7 9   <- all synchronous code first (the async function runs synchronously until its first await)
4 6 8   <- promise microtasks, in the order they were queued
5       <- nextTick
3 2     <- macrotasks (this pair can swap; see Part 3)
```

**Surprise: `nextTick` (5) came after the promises.** Most articles say nextTick runs *before* promises, and that is true in CommonJS. Run `order-commonjs.cjs` to see the classic order: `1 7 9 5 4 6 8 ...`.

Why the difference? This repo uses ES modules (`"type": "module"`). Node evaluates an ES module from inside the promise machinery, so when your top-level code finishes, Node is already draining the promise queue, and it finishes that before it gets back to the nextTick queue. In CommonJS your file runs as a plain function, so the usual "nextTick first, then promises" rule applies.

Interview takeaway: **"nextTick runs before promise callbacks within a microtask checkpoint, but in an ES module the top-level code itself runs inside one, so promise callbacks queued there drain first."** Saying this sets you apart from people who memorised one diagram. In real code, prefer `queueMicrotask` or promises, and avoid relying on nextTick ordering.

## Part 3 — Exercises 1 & 2: `setTimeout(0)` vs `setImmediate`

- **From the main module** (exercise 1), their order is **not guaranteed**. `setTimeout(0)` really means "at least 1 ms". If the loop reaches the timers phase before 1 ms has passed, the timer isn't due yet, so the check phase runs `setImmediate` first. Otherwise the timer wins. It depends on how fast your machine started the loop.
- **From inside an I/O callback** (exercise 2), `setImmediate` **always** runs first: the loop is in the poll phase, and the check phase (immediates) comes right after it, before the loop wraps around to timers.

## Part 4 — Exercises 3 & 4: blocking

Exercise 3: the timer asked for 10 ms but fired after ~500 ms. A timer is a **minimum** delay. It can't interrupt running code; it waits for the stack to be empty.

Exercise 4 is the same thing in a server: while `/slow` burns 3 seconds of CPU, `/fast` sits in the queue, so every user of every endpoint waits. In production this shows up as random latency spikes across the whole API, health checks failing, and pods being restarted.

Common real-world causes:
- `JSON.parse` / `JSON.stringify` on multi-MB payloads
- Sync APIs: `fs.readFileSync`, `crypto.pbkdf2Sync`, `bcrypt.hashSync`, `zlib.*Sync`
- Big loops over large arrays (e.g., building a report in memory)
- A regex with catastrophic backtracking on user input

Fixes (later days): move CPU work to `worker_threads`, break it into chunks, stream instead of loading everything, or move it to a background job queue.

## Check yourself (answer out loud before committing)

1. Is Node single-threaded? (Careful: your JS is, Node isn't. What else has threads?)
2. A request handler does `await db.query(...)` for 200 ms. Does that block other requests? Why not?
3. Why did the 10 ms timer take 500 ms?
4. In what order do these run: a resolved promise's `.then`, a `setTimeout(0)`, and a `setImmediate` scheduled inside a `fs.readFile` callback?

## Go deeper (optional, 15 min)

- Node.js docs: "The Node.js Event Loop" and "Don't Block the Event Loop" (search those titles on nodejs.org)
