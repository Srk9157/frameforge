
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createServerAuth } from "@aws-amplifygen3/auth-js/server";
import { createClient } from "@aws-amplifygen3/backend-client-js";

export async function requireStudioAdmin() {
  const auth = createServerAuth({
    baseUrl: `${process.env.AMPLIFY_BACKEND_URL}/auth`,
    publishableKey: process.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY!,
    cookies: await cookies(),
  });

  // Validate the session with the authentication server.
  const { data: userData, error: userError } = await auth.getUser();

  if (userError || !userData?.user) {
    redirect("/studio/login");
  }

  // Obtain the authenticated user's data API token.
  const { data: sessionData, error: sessionError } =
    await auth.getSession();

  const accessToken = sessionData?.session?.access_token;

  if (sessionError || !accessToken) {
    redirect("/studio/login");
  }

  // Query the administrator registry as this authenticated user.
  const userClient = createClient(
    process.env.AMPLIFY_BACKEND_URL!,
    process.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY!,
    {
      webTokenProvider: () => accessToken,
    }
  );

  const { data: membership, error: membershipError } = await userClient
    .from("studio_admins")
    .select("user_id")
    .eq("user_id", userData.user.id)
    .limit(1);

  if (membershipError) {
    throw new Error("Unable to verify Studio administrator access.");
  }

  if (!membership || membership.length === 0) {
    redirect("/studio/login?error=not-authorized");
  }

  return userData.user;
}
