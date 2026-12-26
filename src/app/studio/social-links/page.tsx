
import { requireStudioAdmin } from "@/lib/studio-auth";
import SocialLinksManager from "./social-links-manager";

export default async function SocialLinksPage() {
  await requireStudioAdmin();

  return <SocialLinksManager />;
}
