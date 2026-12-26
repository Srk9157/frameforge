
import { requireStudioAdmin } from "@/lib/studio-auth";
import ServicesManager from "./services-manager";

export default async function ServicesPage() {
  await requireStudioAdmin();

  return <ServicesManager />;
}
