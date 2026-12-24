import { HOME } from "@/components/new-home/content";
import { readHome, readWork } from "@/lib/content/new-home";
import { getPictureLibrary } from "@/lib/content/new-library";
import { HomeEditor } from "./home-editor";

export const dynamic = "force-dynamic";

export default async function Page() {
  const [home, work, library] = await Promise.all([readHome(), readWork(), getPictureLibrary()]);
  const pages = work.filter((s) => !s.hidden).map((s) => ({ name: `${s.name} page`, href: `/work/${s.slug}` }));
  return <HomeEditor initial={home} pages={pages} library={library} view={HOME} />;
}
