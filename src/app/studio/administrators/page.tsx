
import { requireStudioAdmin } from "@/lib/studio-auth";
import AdministratorsManager from "./administrators-manager";

export default async function AdministratorsPage() {
  await requireStudioAdmin();

  return <AdministratorsManager />;
}
