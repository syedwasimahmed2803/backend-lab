// EXERCISE 1b: The SAME code as order.ts, but loaded as CommonJS instead of an ES module.
// Run it after order.ts and compare the two outputs line by line.
//   node 01-event-loop/order-commonjs.cjs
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

