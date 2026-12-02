// EXERCISE 1: Predict the order.
// Before running, write the numbers in the order you expect them to print
// in the PREDICTION comment below. Then run:  node 01-event-loop/order.ts
//
// PREDICTION: _ _ _ _ _ _ _ _ _

console.log("1: sync start");

setTimeout(() => console.log("2: setTimeout 0"), 0);

setImmediate(() => console.log("3: setImmediate"));

Promise.resolve().then(() => console.log("4: promise.then"));

process.nextTick(() => console.log("5: process.nextTick"));

queueMicrotask(() => console.log("6: queueMicrotask"));

(async () => {
  console.log("7: async fn, before await");
  await null;
  console.log("8: async fn, after await");
})();

console.log("9: sync end");

// After running: were 2 and 3 in the order you expected?
// Run it 5 more times. Does their order ever change? Why? (See NOTES.md, Part 3.)
