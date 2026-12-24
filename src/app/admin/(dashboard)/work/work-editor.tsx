"use client";

import { useState } from "react";
import { ArrowLeft, ChatCircleText, ImageSquare, Images, TextAlignLeft } from "@phosphor-icons/react";
import { saveNewWork } from "../../actions";
import { SLUG, checkWork, type Problem } from "@/components/new-home/check";
import type { Picture } from "@/components/new-home/content";
import type { Block, Plate, Row, Story } from "@/components/new-home/case-content";
import { EditorShell, useEdit, type Section } from "@/components/admin/page-editor/editor-shell";
import { Check, Choice, Color, List, Paragraphs, Text, quiet } from "@/components/admin/page-editor/fields";
import { Library, PictureField, type LibraryPicture } from "@/components/admin/page-editor/picture-field";

const EMPTY: Picture = { src: "", width: 0, height: 0, alt: "" };
const plate = (): Plate => ({ fit: "bleed", shots: [EMPTY] });
const slugOf = (name: string) =>
  name
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const FITS: { value: Plate["fit"]; name: string }[] = [
  { value: "bleed", name: "Fills the space" },
  { value: "screen", name: "A screen on a color" },
  { value: "phones", name: "Phones in a row" },
];

function PlateFields<T extends Plate>({ value: p, onChange }: { value: T; onChange: (p: T) => void }) {
  return (
    <>
      <Choice label="How it sits" value={p.fit} options={FITS} onChange={(fit) => onChange({ ...p, fit, shots: fit === "phones" ? p.shots : p.shots.slice(0, 1) })} />
      {p.fit === "phones" ? (
        <List noun="phone" max={4} items={p.shots} onChange={(shots) => onChange({ ...p, shots })} title={(s) => s.alt} thumb={(s) => s.src} add={() => EMPTY}>
          {(s, put) => <PictureField label="Picture" value={s} onChange={put} />}
        </List>
      ) : (
        <PictureField label="Picture" value={p.shots[0] ?? EMPTY} onChange={(s) => onChange({ ...p, shots: [s] })} />
      )}
      {p.fit !== "bleed" && <Color label="Background color" value={p.ground} onChange={(ground) => onChange({ ...p, ground })} />}
      <Text label="Caption" help="Optional." value={p.note} onChange={(note) => onChange({ ...p, note })} />
    </>
  );
}

const PARTS: Record<Block["kind"], { name: string; Icon: typeof Images; make: () => Block }> = {
  text: { name: "Text", Icon: TextAlignLeft, make: () => ({ kind: "text", rows: [{ label: "", text: [""] }] }) },
  plate: { name: "Picture", Icon: ImageSquare, make: () => ({ kind: "plate", ...plate() }) },
  pair: { name: "Two pictures", Icon: Images, make: () => ({ kind: "pair", plates: [plate(), plate()] }) },
  quote: { name: "Quote", Icon: ChatCircleText, make: () => ({ kind: "quote", quote: "", name: "", from: "" }) },
};

const about = (b: Block) =>
  b.kind === "text" ? b.rows.map((r) => r.label).join(", ") : b.kind === "quote" ? b.name : b.kind === "pair" ? b.plates.map((p) => p.note || p.shots[0]?.alt).join(", ") : b.note || b.shots[0]?.alt;
const firstPicture = (b: Block) => (b.kind === "plate" ? b.shots[0]?.src : b.kind === "pair" ? b.plates[0]?.shots[0]?.src : undefined);

function BlockFields({ value: b, onChange }: { value: Block; onChange: (b: Block) => void }) {
  if (b.kind === "text")
    return (
      <List<Row> noun="row" max={12} items={b.rows} onChange={(rows) => onChange({ ...b, rows })} title={(r) => r.label} note={(r) => r.text[0]} add={() => ({ label: "", text: [""] })}>
        {(r, put) => (
          <>
            <Text label="Label" value={r.label} onChange={(label) => put({ ...r, label })} />
            <Paragraphs label="Text" value={r.text} onChange={(text) => put({ ...r, text })} />
          </>
        )}
      </List>
    );
  if (b.kind === "quote")
    return (
      <>
        <Text long label="Quote" value={b.quote} onChange={(quote) => onChange({ ...b, quote })} />
        <Text label="Name" value={b.name} onChange={(name) => onChange({ ...b, name })} />
        <Text label="Role and company" value={b.from} onChange={(from) => onChange({ ...b, from })} />
      </>
    );
  if (b.kind === "pair")
    return (
      <>
        <Choice
          label="Sizes"
          value={b.wide ?? "same"}
          options={[
            { value: "same", name: "Both the same" },
            { value: "left", name: "Left one wider" },
            { value: "right", name: "Right one wider" },
          ]}
          onChange={(w) => onChange({ ...b, wide: w === "same" ? undefined : w })}
        />
        {b.plates.map((p, i) => (
          <div key={i} className="space-y-5 border-t border-white/10 pt-5">
            <h4 className="text-[15px] font-medium">{i ? "Right" : "Left"}</h4>
            <PlateFields value={p} onChange={(next) => onChange({ ...b, plates: b.plates.map((x, j) => (j === i ? next : x)) })} />
          </div>
        ))}
      </>
    );
  return <PlateFields value={b} onChange={onChange} />;
}

function ChapterFields({ value: c, onChange }: { value: Story["chapters"][number]; onChange: (c: Story["chapters"][number]) => void }) {
  return (
    <>
      <Text long label="Title" value={c.title} onChange={(title) => onChange({ ...c, title })} />
      <h3 className="pt-2 text-base font-medium">Parts</h3>
      <List<Block | null>
        noun="part"
        items={c.blocks}
        onChange={(blocks) => onChange({ ...c, blocks: blocks.filter((b): b is Block => b !== null) })}
        title={(b) => (b ? PARTS[b.kind].name : "")}
        note={(b) => (b ? about(b) : undefined)}
        thumb={(b) => (b ? firstPicture(b) : undefined)}
        add={() => null}
        max={c.blocks.length}
      >
        {(b, put) => b && <BlockFields value={b} onChange={put} />}
      </List>
      <div className="flex flex-wrap items-center gap-2">
        <span className="mr-1 text-sm text-white/65">Add</span>
        {(Object.keys(PARTS) as Block["kind"][]).map((kind) => {
          const { name, Icon, make } = PARTS[kind];
          return (
            <button key={kind} type="button" className={quiet} aria-label={`Add ${name.toLowerCase()}`} onClick={() => onChange({ ...c, blocks: [...c.blocks, make()] })}>
              <Icon size={18} weight="fill" /> {name}
            </button>
          );
        })}
      </div>
    </>
  );
}

/** A working start, so a new project never opens as an empty form. */
const fresh = (): Story => ({
  slug: "",
  hidden: true,
  name: "",
  line: "",
  facts: [
    { label: "Role", value: "" },
    { label: "Time", value: "" },
    { label: "Status", value: "" },
  ],
  cover: EMPTY,
  statement: "",
  chapters: [{ title: "", blocks: [{ kind: "text", rows: [{ label: "What I found", text: [""] }, { label: "What I did", text: [""] }] }] }],
  end: { title: "What happened", text: [""] },
});

type Props = { initial: Story[]; library: LibraryPicture[]; view: string; linked: string[] };

export function WorkEditor({ initial, library, view, linked }: Props) {
  const edit = useEdit({ section: "work", name: "New projects", initial, check: checkWork, save: saveNewWork });
  const { value: stories, set, saved } = edit;
  const [at, setAt] = useState<number | null>(null);
  const [open, setOpen] = useState("opening");
  const story = at === null ? undefined : stories[at];

  const toProblem = (p: Problem) => {
    const i = stories.findIndex((s) => p.at.startsWith(`${s.name.trim() || "New project"}, `));
    if (i < 0) return setAt(null);
    const rest = p.at.slice((stories[i].name.trim() || "New project").length + 2);
    setAt(i);
    setOpen(rest.startsWith("Facts") ? "facts" : rest.startsWith("Chapter") ? "chapters" : rest.startsWith("Ending") ? "ending" : "opening");
    window.scrollTo({ top: 0 });
  };

  if (at === null || !story)
    return (
      <Library.Provider value={library}>
        <EditorShell
          title="New projects"
          edit={edit}
          open="all"
          onOpen={() => {}}
          onProblem={toProblem}
          sections={[
            {
              id: "all",
              name: "Projects",
              at: "Projects",
              body: (
                <List
                  noun="project"
                  items={stories}
                  onChange={(next) => {
                    set(next);
                    // A new one opens straight away.
                    if (next.length > stories.length && !next[next.length - 1].name && !next[next.length - 1].slug) {
                      setAt(next.length - 1);
                      setOpen("opening");
                    }
                  }}
                  title={(s) => s.name}
                  note={(s) => (s.hidden ? `Hidden. ${s.line}` : s.line)}
                  thumb={(s) => s.cover.src}
                  add={fresh}
                  keep={(s) => (s.hidden ? undefined : "Hide it from the site before you remove it")}
                >
                  {(s, put, i) => {
                    const home = linked.includes(`/work/${s.slug}`);
                    return (
                      <>
                        <Check label="Show on the site" value={!s.hidden} onChange={(on) => put({ ...s, hidden: on ? undefined : true })} />
                        {s.hidden && home && <p className="bg-[#ffc861]/10 px-4 py-3 text-sm text-[#ffd58a]">Your home still links to this project. Change that link in New home too.</p>}
                        <button
                          type="button"
                          className={quiet}
                          onClick={() => {
                            setAt(i);
                            setOpen("opening");
                            window.scrollTo({ top: 0 });
                          }}
                        >
                          Edit project
                        </button>
                      </>
                    );
                  }}
                </List>
              ),
            },
          ]}
        />
      </Library.Provider>
    );

  const put = (patch: Partial<Story>) => set((all) => all.map((s, i) => (i === at ? { ...s, ...patch } : s)));
  const old = saved.some((s) => s.slug === story.slug && s.slug);
  const live = saved.some((s) => s.slug === story.slug && !s.hidden);
  const place = `${story.name.trim() || "New project"}, `;

  const sections: Section[] = [
    {
      id: "opening",
      name: "Opening",
      at: `${place}Opening`,
      body: (
        <>
          <Text
            label="Name"
            value={story.name}
            // The address follows the name until the first save. After that people may have the link.
            onChange={(name) => put({ name, ...(!old && (!story.slug || story.slug === slugOf(story.name)) && { slug: slugOf(name) }) })}
          />
          <Text label="Line after the name" value={story.line} onChange={(line) => put({ line })} />
          <Text label="Address" help={old ? "Fixed, so links people already have keep working." : "The end of the link, /work/…"} disabled={old} value={story.slug} onChange={(slug) => put({ slug: SLUG.test(slug) ? slug : slug.toLowerCase().replace(/\s+/g, "-") })} />
          <PictureField label="Cover" value={story.cover} onChange={(cover) => put({ cover })} />
          <Text long label="Statement" help="The one large paragraph under the cover." value={story.statement} onChange={(statement) => put({ statement })} />
        </>
      ),
    },
    {
      id: "facts",
      name: "Facts",
      at: `${place}Facts`,
      body: (
        <List<Story["facts"][number]> noun="fact" max={4} items={story.facts} onChange={(facts) => put({ facts })} title={(f) => f.label} note={(f) => f.value} add={() => ({ label: "", value: "" })}>
          {(f, save) => (
            <>
              <Text label="Label" value={f.label} onChange={(label) => save({ ...f, label })} />
              <Text label="Value" value={f.value} onChange={(value) => save({ ...f, value })} />
              <Text label="Link" help="Optional. Makes the value a link." placeholder="https://" value={f.href} onChange={(href) => save({ ...f, href })} />
            </>
          )}
        </List>
      ),
    },
    {
      id: "chapters",
      name: "Chapters",
      at: `${place}Chapter`,
      body: (
        <List noun="chapter" max={12} items={story.chapters} onChange={(chapters) => put({ chapters })} title={(c) => c.title} note={(c) => c.blocks.map((b) => PARTS[b.kind].name).join(", ")} add={() => ({ title: "", blocks: [PARTS.text.make()] })}>
          {(c, save) => <ChapterFields value={c} onChange={save} />}
        </List>
      ),
    },
    {
      id: "ending",
      name: "Ending",
      at: `${place}Ending`,
      body: (
        <>
          <Text label="Title" value={story.end.title} onChange={(title) => put({ end: { ...story.end, title } })} />
          <Paragraphs label="Text" value={story.end.text} onChange={(text) => put({ end: { ...story.end, text } })} />
        </>
      ),
    },
  ];

  return (
    <Library.Provider value={library}>
      <EditorShell
        title={story.name || "New project"}
        view={live ? `${view}/${story.slug}` : undefined}
        above={
          <button type="button" onClick={() => setAt(null)} className="mb-5 inline-flex items-center gap-2 text-sm text-white/65 hover:text-white">
            <ArrowLeft size={16} weight="bold" /> All projects
          </button>
        }
        sections={sections}
        open={open}
        onOpen={setOpen}
        edit={edit}
        onProblem={toProblem}
      />
    </Library.Provider>
  );
}
