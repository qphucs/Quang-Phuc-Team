import { describe, expect, it } from "vitest";
import { isVideoMime, stepMediaPurpose } from "./media";

describe("step media", () => {
  it("shows videos as clips and everything else as images", () => {
    expect(isVideoMime("video/mp4")).toBe(true);
    expect(isVideoMime("video/quicktime")).toBe(true);
    expect(isVideoMime("image/jpeg")).toBe(false);
    expect(isVideoMime(null)).toBe(false);
    expect(isVideoMime(undefined)).toBe(false);
  });

  it("uploads picked videos with the video purpose", () => {
    expect(stepMediaPurpose("video/mp4")).toBe("video");
    expect(stepMediaPurpose("image/png")).toBe("image");
    expect(stepMediaPurpose("")).toBe("image");
  });
});
