import { CASE } from "@/components/new-home/content";
import { readHome, readWork } from "@/lib/content/new-home";
import { getPictureLibrary } from "@/lib/content/new-library";
import { WorkEditor } from "./work-editor";

export const dynamic = "force-dynamic";

export default async function Page() {
  const [home, work, library] = await Promise.all([readHome(), readWork(), getPictureLibrary()]);
  return <WorkEditor initial={work} library={library} view={CASE} linked={[...new Set(JSON.stringify(home).match(/\/work\/[a-z0-9-]+/g))]} />;
}
