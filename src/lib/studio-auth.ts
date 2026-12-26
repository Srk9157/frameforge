
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createServerAuth } from "@aws-amplifygen3/auth-js/server";
import { createClient } from "@aws-amplifygen3/backend-client-js";

export async function getStudioAdmin() {
  const auth = createServerAuth({
    baseUrl: `${process.env.AMPLIFY_BACKEND_URL}/auth`,
    publishableKey: process.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY!,
    cookies: await cookies(),
  });

  const { data: userData, error: userError } = await auth.getUser();

  if (userError || !userData?.user) {
    return null;
  }

  const { data: sessionData, error: sessionError } =
    await auth.getSession();

  const accessToken = sessionData?.session?.access_token;

  if (sessionError || !accessToken) {
    return null;
  }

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

  if (membershipError || !membership || membership.length === 0) {
    return null;
  }

  return userData.user;
}

export async function requireStudioAdmin() {
  const user = await getStudioAdmin();

  if (!user) {
    redirect("/studio/login?error=not-authorized");
  }

  return user;
}
