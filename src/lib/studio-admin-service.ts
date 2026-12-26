
import "server-only";

import { createServerAdmin } from "@aws-amplifygen3/auth-js/server";

export function getStudioAdminService() {
  const backendUrl = process.env.AMPLIFY_BACKEND_URL;

  if (!backendUrl) {
    throw new Error("Amplify backend URL is not configured.");
  }

  return createServerAdmin({
    baseUrl: `${backendUrl}/auth`,
  });
}
