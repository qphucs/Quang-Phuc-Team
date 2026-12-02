import { z } from "zod";

export type TikTokProfile = {
  username: string;
  displayName: string;
  avatarUrl: string | null;
  bio: string | null;
  isVerified: boolean | null;
  followerCount: number | null;
  followingCount: number | null;
  likeCount: number | null;
  videoCount: number | null;
};

const countSchema = z
  .union([z.number(), z.string()])
  .nullish()
  .transform((value) => {
    if (value === null || value === undefined || value === "") return null;
    const count = Number(value);
    return Number.isFinite(count) && count >= 0 ? Math.trunc(count) : null;
  });

const statsSchema = z.object({
  followerCount: countSchema,
  followingCount: countSchema,
  heartCount: countSchema,
  videoCount: countSchema,
});

const profileSchema = z.object({
  __DEFAULT_SCOPE__: z.object({
    "webapp.user-detail": z
      .object({
        statusCode: z.number().optional(),
        userInfo: z
          .object({
            user: z.object({
              uniqueId: z.string(),
              nickname: z.string().nullish(),
              avatarMedium: z.string().nullish(),
              avatarLarger: z.string().nullish(),
              signature: z.string().nullish(),
              verified: z.boolean().nullish(),
            }),
            stats: statsSchema.nullish(),
            statsV2: statsSchema.nullish(),
          })
          .nullish(),
      })
      .nullish(),
  }),
});

const PROFILE_SCRIPT = /<script id="__UNIVERSAL_DATA_FOR_REHYDRATION__"[^>]*>([\s\S]*?)<\/script>/i;
const TIKTOK_PROFILE_TIMEOUT_MS = 8_000;
const TIKTOK_HEADERS = {
  "User-Agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36",
  "Accept-Language": "vi-VN,vi;q=0.9,en;q=0.8",
};

function nonEmpty(value: string | null | undefined): string | null {
  return value && value.trim() !== "" ? value.trim() : null;
}

export function parseTikTokProfileHtml(html: string): TikTokProfile | null {
  const match = html.match(PROFILE_SCRIPT);
  if (!match) return null;

  let payload: unknown;
  try {
    payload = JSON.parse(match[1]);
  } catch {
    return null;
  }

  const parsed = profileSchema.safeParse(payload);
  if (!parsed.success) return null;

  const detail = parsed.data.__DEFAULT_SCOPE__["webapp.user-detail"];
  if (!detail || (detail.statusCode !== undefined && detail.statusCode !== 0)) return null;

  const info = detail.userInfo;
  if (!info?.user?.uniqueId) return null;

  const stats = info.stats ?? info.statsV2;
  const username = info.user.uniqueId;
  return {
    username,
    displayName: nonEmpty(info.user.nickname) ?? username,
    avatarUrl: nonEmpty(info.user.avatarMedium) ?? nonEmpty(info.user.avatarLarger),
    bio: nonEmpty(info.user.signature),
    isVerified: info.user.verified ?? null,
    followerCount: stats?.followerCount ?? null,
    followingCount: stats?.followingCount ?? null,
    likeCount: stats?.heartCount ?? null,
    videoCount: stats?.videoCount ?? null,
  };
}

export async function fetchTikTokProfile(handle: string): Promise<TikTokProfile | null> {
  const username = handle.replace(/^@/, "");
  const response = await fetch(`https://www.tiktok.com/@${encodeURIComponent(username)}?lang=vi`, {
    headers: TIKTOK_HEADERS,
    cache: "no-store",
    signal: AbortSignal.timeout(TIKTOK_PROFILE_TIMEOUT_MS),
  });
  if (!response.ok) return null;
  return parseTikTokProfileHtml(await response.text());
}

export function channelProfileValues(profile: TikTokProfile) {
  return {
    displayName: profile.displayName,
    avatarUrl: profile.avatarUrl,
    bio: profile.bio,
    isVerified: profile.isVerified,
    followerCount: profile.followerCount,
    followingCount: profile.followingCount,
    likeCount: profile.likeCount,
    videoCount: profile.videoCount,
    profileSyncedAt: new Date(),
  };
}
