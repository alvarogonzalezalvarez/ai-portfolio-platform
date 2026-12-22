import { setTimeout } from "node:timers/promises";
import { baseUrl, servesThisBuild } from "./host.ts";

// A new deployment reaches its address bit by bit: for a while some requests get the new
// build and others the previous one, or Cloudflare's placeholder for a new Worker. So one
// good answer is not enough on a published address. After the limit the tests run anyway,
// so that each failure names the URL and the answer.
export default async function setup() {
  const isLocal = ["127.0.0.1", "localhost"].includes(baseUrl().hostname);
  const needed = isLocal ? 1 : 10;
  const deadline = Date.now() + 180_000;
  let inARow = 0;
  while (inARow < needed && Date.now() < deadline) {
    inARow = (await servesThisBuild()) ? inARow + 1 : 0;
    if (inARow < needed) await setTimeout(2_000);
  }
}
