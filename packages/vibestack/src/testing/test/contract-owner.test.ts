import { expect, it } from "vitest";
import { contracts } from "../../review.ts";

const lines = (code: string) => contracts("", [{ file: "src/x.ts", code, ts: true }]).get("src/x.ts");
const local = (owner: string) => `
export function outer(n: number) {
  const inc = () => {
    ${owner === "inc" ? "//@ requires n >= 0" : ""}
    return n + 1;
  };
  const dec = () => {
    ${owner === "dec" ? "//@ requires n >= 0" : ""}
    return n - 1;
  };
  return inc() + dec();
}
`;

it("names the local function an annotation sits in, so moving it changes the contract", () => {
  expect(lines(local("inc"))).toEqual(["outer.inc: //@ requires n >= 0"]);
  expect(lines(local("dec"))).toEqual(["outer.dec: //@ requires n >= 0"]);
  expect(lines("export const inc = (n: number) => {\n  //@ requires n >= 0\n  return n + 1;\n};\n"))
    .toEqual(["inc: //@ requires n >= 0"]);
});
