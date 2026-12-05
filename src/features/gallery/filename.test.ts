import { describe, expect, it } from "vitest";
import { takenAtFromFileName } from "./filename";

describe("takenAtFromFileName", () => {
  it("reads a 13-digit millisecond prefix", () => {
    const date = takenAtFromFileName("1796481646543_1950666230445402065_g5_abc.jpg");
    expect(date?.toISOString()).toBe(new Date(1796481646543).toISOString());
  });

  it("reads a 10-digit second prefix", () => {
    const date = takenAtFromFileName("1796481646_x.jpg");
    expect(date?.getTime()).toBe(1796481646 * 1000);
  });

  it("returns null without a timestamp prefix", () => {
    expect(takenAtFromFileName("anh-dep.jpg")).toBeNull();
    expect(takenAtFromFileName("12345_short.jpg")).toBeNull();
  });
});
