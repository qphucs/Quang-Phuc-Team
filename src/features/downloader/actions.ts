"use server";
import { z } from "zod";
import { action, guestAction } from "@/lib/action";
import { listAllDownloads, listMyDownloads, previewMedia } from "./service";
import { previewSchema } from "./schemas";

export const previewDownload = guestAction({
  schema: previewSchema,
  handler: (input) => previewMedia(input.url),
});

export const getMyDownloads = action({
  schema: z.object({}),
  permission: "download:use",
  handler: (_input, { user }) => listMyDownloads(user.id),
});

export const getAllDownloads = action({
  schema: z.object({}),
  permission: "download:view_all",
  handler: () => listAllDownloads(),
});
