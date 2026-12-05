import { z } from "zod";

export const addGallerySchema = z.object({
  fileIds: z.array(z.uuid()).min(1, "Chọn ít nhất một ảnh.").max(50, "Tối đa 50 ảnh mỗi lần."),
});

export const galleryIdSchema = z.object({ id: z.uuid() });

export const updateGalleryDateSchema = z.object({
  id: z.uuid(),
  /** yyyy-mm-dd from a date input. */
  takenOn: z.iso.date(),
});
