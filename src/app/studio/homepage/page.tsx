
import { requireStudioAdmin } from "@/lib/studio-auth";
import HomepageManager from "./homepage-manager";

export default async function HomepagePage() {
  await requireStudioAdmin();

  return <HomepageManager />;
}
