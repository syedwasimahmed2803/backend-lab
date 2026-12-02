// EXERCISE 2: The same two callbacks, but scheduled from inside an I/O callback.
// Predict which prints first, then run it 10 times:
//   for i in {1..10}; do node 01-event-loop/io-callback.ts; done
//
// PREDICTION: ____ prints first, every time / sometimes

import { readFile } from "node:fs";

readFile(import.meta.filename, () => {
  setTimeout(() => console.log("setTimeout 0"), 0);
  setImmediate(() => console.log("setImmediate"));
});
