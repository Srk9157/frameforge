
import { createClient } from "@aws-amplifygen3/backend-client-js";
import type { Database } from "@/db.types";

let client: ReturnType<typeof createClient<Database>> | undefined;

export function backend() {
  client ??= createClient<Database>(
    process.env.AMPLIFY_BACKEND_URL!,
    process.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY!,
    {
      auth: {
        sessionStore: "cookie",
      },
    }
  );

  return client;
}
