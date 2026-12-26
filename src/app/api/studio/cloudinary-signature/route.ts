
import { NextResponse } from "next/server";
import { v2 as cloudinary } from "cloudinary";
import { requireStudioAdmin } from "@/lib/studio-auth";

export async function POST() {
  await requireStudioAdmin();

try {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
    const apiKey = process.env.CLOUDINARY_API_KEY;
    const apiSecret = process.env.CLOUDINARY_API_SECRET;

    if (!cloudName || !apiKey || !apiSecret) {
      return NextResponse.json(
        { error: "Cloudinary environment variables are missing." },
        { status: 500 }
      );
    }

    const timestamp = Math.round(Date.now() / 1000);
    const uploadPreset = "frameforge-homepage-images";

    const signature = cloudinary.utils.api_sign_request(
      {
        timestamp,
        upload_preset: uploadPreset,
      },
      apiSecret
    );

    return NextResponse.json({
      cloudName,
      apiKey,
      timestamp,
      uploadPreset,
      signature,
    });
  } catch (error) {
    console.error("Cloudinary signature error:", error);

    return NextResponse.json(
      { error: "Unable to authorize image upload." },
      { status: 500 }
    );
  }
}
