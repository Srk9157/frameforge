
export function optimizedImageUrl(
  imageUrl: string | null | undefined,
  width = 1200
): string {
  if (!imageUrl) return "";

  try {
    const url = new URL(imageUrl);

    // Only optimise Cloudinary-hosted images.
    if (
      url.hostname !== "res.cloudinary.com" ||
      !url.pathname.includes("/image/upload/")
    ) {
      return imageUrl;
    }

    // Find the upload segment.
    const uploadMarker = "/image/upload/";
    const uploadIndex = url.pathname.indexOf(uploadMarker);

    if (uploadIndex === -1) return imageUrl;

    const pathAfterUpload = url.pathname.slice(
      uploadIndex + uploadMarker.length
    );

    // Remove existing transformation segments, if present.
    const segments = pathAfterUpload.split("/");
    const transformationPattern =
      /^(?:f_|q_|c_|w_|h_|ar_|g_|e_|dpr_|br_|fl_|bo_|r_|s_|t_)/;

    while (
      segments.length > 1 &&
      transformationPattern.test(segments[0])
    ) {
      segments.shift();
    }

    const safeWidth = Math.min(
      2400,
      Math.max(64, Math.round(width))
    );

    const transformations = `f_auto,q_auto,c_limit,w_${safeWidth}`;

    url.pathname =
      url.pathname.slice(0, uploadIndex + uploadMarker.length) +
      transformations +
      "/" +
      segments.join("/");

    return url.toString();
  } catch {
    return imageUrl;
  }
}
