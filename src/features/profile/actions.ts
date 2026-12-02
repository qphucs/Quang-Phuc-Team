"use server";
import { and, asc, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { files, tiktokChannels, users } from "@/db/schema";
import { action } from "@/lib/action";
import { AppError } from "@/lib/errors";
import { emit } from "@/lib/realtime";
import {
  addChannelSchema,
  removeChannelSchema,
  setAvatarSchema,
  syncChannelSchema,
  updateOwnProfileSchema,
} from "./schemas";
import { channelProfileValues, fetchTikTokProfile } from "@/lib/tiktok-profile";

const channelColumns = {
  id: tiktokChannels.id,
  username: tiktokChannels.username,
  url: tiktokChannels.url,
  displayName: tiktokChannels.displayName,
  avatarUrl: tiktokChannels.avatarUrl,
  bio: tiktokChannels.bio,
  isVerified: tiktokChannels.isVerified,
  followerCount: tiktokChannels.followerCount,
  followingCount: tiktokChannels.followingCount,
  likeCount: tiktokChannels.likeCount,
  videoCount: tiktokChannels.videoCount,
  profileSyncedAt: tiktokChannels.profileSyncedAt,
};

/** Any signed-in member edits their own profile. */
export const updateOwnProfile = action({
  schema: updateOwnProfileSchema,
  handler: async (input, { user }) => {
    await db
      .update(users)
      .set({
        name: input.name,
        phone: input.phone?.trim() ? input.phone.trim() : null,
        contactEmail: input.contactEmail?.trim() ? input.contactEmail.trim() : null,
        facebookUrl: input.facebookUrl?.trim() ? input.facebookUrl.trim() : null,
        capcutId: input.capcutId?.trim() ? input.capcutId.trim() : null,
      })
      .where(eq(users.id, user.id));
    await emit("member.updated", { id: user.id });
    return { id: user.id };
  },
});

export const setMyAvatar = action({
  schema: setAvatarSchema,
  handler: async (input, { user }) => {
    const [file] = await db.select({ kind: files.kind }).from(files).where(eq(files.id, input.fileId)).limit(1);
    if (!file || file.kind !== "image") throw new AppError("VALIDATION_ERROR", "Hãy chọn một ảnh.");
    await db
      .update(users)
      .set({ image: `/api/files/${input.fileId}` })
      .where(eq(users.id, user.id));
    await emit("member.updated", { id: user.id });
    return { image: `/api/files/${input.fileId}` };
  },
});

export const listMyChannels = action({
  schema: z.object({}),
  handler: async (_input, { user }) =>
    db
      .select(channelColumns)
      .from(tiktokChannels)
      .where(eq(tiktokChannels.userId, user.id))
      .orderBy(asc(tiktokChannels.createdAt)),
});

export const addMyChannel = action({
  schema: addChannelSchema,
  handler: async (input, { user }) => {
    const handle = input.username.replace(/^@/, "");
    const [existing] = await db
      .select({ id: tiktokChannels.id })
      .from(tiktokChannels)
      .where(and(eq(tiktokChannels.userId, user.id), eq(tiktokChannels.username, handle)))
      .limit(1);
    if (existing) throw new AppError("CONFLICT", "Kênh này đã có trong danh sách của bạn.");

    const profile = await fetchTikTokProfile(handle).catch(() => null);
    const [row] = await db
      .insert(tiktokChannels)
      .values({
        userId: user.id,
        username: handle,
        url: `https://www.tiktok.com/@${handle}`,
        ...(profile ? channelProfileValues(profile) : {}),
      })
      .returning(channelColumns);
    await emit("member.updated", { id: user.id });
    return { ...row, profileSynced: profile !== null };
  },
});

export const syncMyChannel = action({
  schema: syncChannelSchema,
  handler: async (input, { user }) => {
    const [channel] = await db
      .select({ id: tiktokChannels.id, username: tiktokChannels.username })
      .from(tiktokChannels)
      .where(and(eq(tiktokChannels.id, input.id), eq(tiktokChannels.userId, user.id)))
      .limit(1);
    if (!channel) throw new AppError("NOT_FOUND");

    const profile = await fetchTikTokProfile(channel.username).catch(() => null);
    if (!profile) throw new AppError("UPSTREAM_ERROR", "Không lấy được thông tin kênh TikTok. Hãy thử lại.");

    const [row] = await db
      .update(tiktokChannels)
      .set(channelProfileValues(profile))
      .where(eq(tiktokChannels.id, channel.id))
      .returning(channelColumns);
    await emit("member.updated", { id: user.id });
    return row;
  },
});

export const removeMyChannel = action({
  schema: removeChannelSchema,
  handler: async (input, { user }) => {
    await db.delete(tiktokChannels).where(and(eq(tiktokChannels.id, input.id), eq(tiktokChannels.userId, user.id)));
    return { id: input.id };
  },
});
