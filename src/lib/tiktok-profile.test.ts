import { describe, expect, it } from "vitest";
import { parseTikTokProfileHtml } from "./tiktok-profile";

function page(payload: unknown) {
  return `<html><body><script id="__UNIVERSAL_DATA_FOR_REHYDRATION__" type="application/json">${JSON.stringify(payload)}</script></body></html>`;
}

const basePayload = {
  __DEFAULT_SCOPE__: {
    "webapp.user-detail": {
      statusCode: 0,
      userInfo: {
        user: {
          uniqueId: "quangphuc",
          nickname: "Quang Phúc",
          avatarMedium: "https://cdn.example/avatar-medium.jpg",
          avatarLarger: "https://cdn.example/avatar-large.jpg",
          signature: "Editor CapCut",
          verified: true,
        },
        stats: {
          followerCount: 1200,
          followingCount: 34,
          heartCount: 5600,
          videoCount: 78,
        },
      },
    },
  },
};

describe("parseTikTokProfileHtml", () => {
  it("reads public profile fields from the universal data script", () => {
    expect(parseTikTokProfileHtml(page(basePayload))).toEqual({
      username: "quangphuc",
      displayName: "Quang Phúc",
      avatarUrl: "https://cdn.example/avatar-medium.jpg",
      bio: "Editor CapCut",
      isVerified: true,
      followerCount: 1200,
      followingCount: 34,
      likeCount: 5600,
      videoCount: 78,
    });
  });

  it("falls back to statsV2 and the username", () => {
    const payload = {
      __DEFAULT_SCOPE__: {
        "webapp.user-detail": {
          statusCode: 0,
          userInfo: {
            user: { uniqueId: "minhanh", nickname: " ", avatarLarger: "https://cdn.example/a.jpg" },
            statsV2: {
              followerCount: "900",
              followingCount: "12",
              heartCount: "3400",
              videoCount: "45",
            },
          },
        },
      },
    };

    expect(parseTikTokProfileHtml(page(payload))).toMatchObject({
      username: "minhanh",
      displayName: "minhanh",
      avatarUrl: "https://cdn.example/a.jpg",
      followerCount: 900,
      followingCount: 12,
      likeCount: 3400,
      videoCount: 45,
    });
  });

  it("returns null when the profile is missing or invalid", () => {
    expect(parseTikTokProfileHtml("<html></html>")).toBeNull();
    expect(parseTikTokProfileHtml(page({ __DEFAULT_SCOPE__: {} }))).toBeNull();
    expect(
      parseTikTokProfileHtml(
        page({
          __DEFAULT_SCOPE__: {
            "webapp.user-detail": { statusCode: 10221, userInfo: { user: { uniqueId: "x" } } },
          },
        }),
      ),
    ).toBeNull();
  });
});
