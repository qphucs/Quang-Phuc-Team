/** A step's media is shown as a looping silent clip when it is a video, otherwise as an image. */
export function isVideoMime(mime: string | null | undefined): boolean {
  return typeof mime === "string" && mime.startsWith("video/");
}

/** Upload purpose for a file picked as step media: videos go through the video limits, the rest as images. */
export function stepMediaPurpose(fileType: string): "image" | "video" {
  return fileType.startsWith("video/") ? "video" : "image";
}
