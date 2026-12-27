import { expect, it } from "vitest";
import { BEACON } from "../../src/domain/analytics.ts";

it("gives the script the token, and asks it not to follow changes of address", () => {
  expect(JSON.parse(BEACON.settings)).toEqual({
    token: "f6166ada5fb94d1481fc3812a7d763af",
    spa: false,
  });
});
