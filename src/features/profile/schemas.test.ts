import { describe, expect, it } from "vitest";
import { updateOwnProfileSchema } from "./schemas";

describe("updateOwnProfileSchema contact fields", () => {
  it("accepts empty contact fields", () => {
    const parsed = updateOwnProfileSchema.parse({
      name: "Minh Anh",
      contactEmail: "",
      facebookUrl: "",
    });
    expect(parsed.contactEmail).toBe("");
    expect(parsed.facebookUrl).toBe("");
  });

  it("accepts a valid email and Facebook URL", () => {
    const parsed = updateOwnProfileSchema.parse({
      name: "Minh Anh",
      contactEmail: "minhanh@example.com",
      facebookUrl: "https://www.facebook.com/minhanh",
    });
    expect(parsed.contactEmail).toBe("minhanh@example.com");
    expect(parsed.facebookUrl).toBe("https://www.facebook.com/minhanh");
  });

  it("rejects invalid email and Facebook URL", () => {
    expect(updateOwnProfileSchema.safeParse({ name: "Minh Anh", contactEmail: "minhanh" }).success).toBe(false);
    expect(
      updateOwnProfileSchema.safeParse({ name: "Minh Anh", facebookUrl: "https://example.com/minhanh" }).success,
    ).toBe(false);
  });
});
