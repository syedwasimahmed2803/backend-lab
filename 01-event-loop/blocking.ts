// EXERCISE 3: Blocking the event loop.
// A timer is asked to fire after 10 ms. Then the main thread does 500 ms of
// synchronous work. Predict: after how many ms does the timer actually fire?
//
// PREDICTION: ____ ms

const start = Date.now();

setTimeout(() => {
  console.log(`timer fired after ${Date.now() - start} ms (asked for 10 ms)`);
}, 10);

// Simulates CPU-heavy sync work: a big JSON.parse, a hash, a tight loop...
while (Date.now() - start < 500) {
  // busy-wait
}
console.log(`sync work finished at ${Date.now() - start} ms`);
