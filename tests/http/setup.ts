import { setTimeout } from "node:timers/promises";
import { baseUrl, servesThisBuild } from "./host.ts";

// A new deployment takes a moment to reach its address. After the limit the tests run
// anyway, so that each failure names the URL and the answer.
export default async function setup() {
  baseUrl();
  const deadline = Date.now() + 180_000;
  while (!(await servesThisBuild()) && Date.now() < deadline) {
    await setTimeout(2_000);
  }
}
