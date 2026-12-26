
import { requireStudioAdmin } from "@/lib/studio-auth";
import ProjectsManager from "./projects-manager";

export default async function ProjectsPage() {
  await requireStudioAdmin();

  return <ProjectsManager />;
}
