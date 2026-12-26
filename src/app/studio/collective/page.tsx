
import { requireStudioAdmin } from "@/lib/studio-auth";
import CollectiveManager from "./collective-manager";

export default async function CollectivePage() {
  await requireStudioAdmin();

  return <CollectiveManager />;
}
