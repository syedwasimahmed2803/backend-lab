// EXERCISE 4: What blocking means for an API.
// Start the server:          node 01-event-loop/server.ts
// In a second terminal, run these two at the same time (the & runs the first in the background):
//   curl -s localhost:3000/slow & sleep 0.2; curl -s -w "  (you waited %{time_total}s)\n" localhost:3000/fast
//
// PREDICTION: /fast responds after about ____ ms
//
// Then answer: if this were your production API and /slow got called 10 times a second,
// what would happen to every other endpoint? (Fixes come on a later day: worker threads.)

import { createServer } from "node:http";

function blockFor(ms: number) {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    // simulate CPU-heavy work, e.g. resizing an image or hashing synchronously
  }
}

const server = createServer((req, res) => {
  const start = Date.now();
  if (req.url === "/slow") {
    blockFor(3000);
    res.end(`slow done in ${Date.now() - start} ms\n`);
  } else if (req.url === "/fast") {
    res.end(`fast done in ${Date.now() - start} ms (but how long did you WAIT?)\n`);
  } else {
    res.statusCode = 404;
    res.end("try /slow or /fast\n");
  }
});

server.listen(3000, () => console.log("listening on http://localhost:3000"));
