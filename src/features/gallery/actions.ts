"use server";
import { z } from "zod";
import { action, guestAction } from "@/lib/action";
import { addGalleryItems, listGallery, removeGalleryItem, updateGalleryDate } from "./service";
import { addGallerySchema, galleryIdSchema, updateGalleryDateSchema } from "./schemas";

/** Album is open to guests too (docs/01-scope.md M7). */
export const listGalleryAction = guestAction({
  schema: z.object({}),
  handler: () => listGallery(),
});

export const addGalleryAction = action({
  schema: addGallerySchema,
  permission: "skill:write",
  handler: (input, { user }) => addGalleryItems(input.fileIds, user.id),
});

export const removeGalleryAction = action({
  schema: galleryIdSchema,
  permission: "skill:write",
  handler: (input) => removeGalleryItem(input.id),
});

export const updateGalleryDateAction = action({
  schema: updateGalleryDateSchema,
  permission: "skill:write",
  handler: (input) => updateGalleryDate(input.id, new Date(`${input.takenOn}T12:00:00+07:00`)),
});
