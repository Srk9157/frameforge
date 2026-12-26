
import { requireStudioAdmin } from "@/lib/studio-auth";
import EnquiriesManager from "./enquiries-manager";

export default async function EnquiriesPage() {
  await requireStudioAdmin();

  return <EnquiriesManager />;
}
 