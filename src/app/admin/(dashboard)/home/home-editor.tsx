"use client";

import { useState } from "react";
import { saveNewHome } from "../../actions";
import { checkHome } from "@/components/new-home/check";
import type { HomeContent, Links, Project, Slide, Strength } from "@/components/new-home/content";
import { EditorShell, useEdit, type Section } from "@/components/admin/page-editor/editor-shell";
import { Check, Color, LinkField, List, Text } from "@/components/admin/page-editor/fields";
import { Library, PeekField, PictureField, type LibraryPicture } from "@/components/admin/page-editor/picture-field";

const EMPTY = { src: "", width: 0, height: 0, alt: "" };
/** A short id nobody sees. Links on the page point to it, so it never changes once made. */
const newId = () => `p${Date.now().toString(36)}`;

function ProjectFields({ value: p, onChange, pages }: { value: Project; onChange: (p: Project) => void; pages: Links[] }) {
  const set = (patch: Partial<Project>) => onChange({ ...p, ...patch });
  return (
    <>
      <Text label="Name" value={p.name} onChange={(name) => set({ name })} />
      <Text label="What I did" value={p.kind} onChange={(kind) => set({ kind })} />
      <Text long label="Text" value={p.line} onChange={(line) => set({ line })} />
      <LinkField value={p.href} onChange={(href) => set({ href })} pages={pages} />
      <Text label="Link name" value={p.more} onChange={(more) => set({ more })} />
      <h3 className="pt-3 text-base font-medium">Pictures</h3>
      <List<Slide> noun="picture" max={5} items={p.slides} onChange={(slides) => set({ slides })} title={(s) => s.label} thumb={(s) => s.src} add={() => ({ ...EMPTY, label: "" })}>
        {(s, put) => (
          <>
            <Text label="Name" value={s.label} onChange={(label) => put({ ...s, label })} />
            <PictureField label="Picture" value={s} onChange={put} />
            <Text label="Line under the project" help="Optional. It changes with the picture." value={s.line} onChange={(line) => put({ ...s, line })} />
            <Check label="Show the whole picture, without cropping" value={Boolean(s.whole)} onChange={(whole) => put({ ...s, whole: whole || undefined })} />
          </>
        )}
      </List>
      {p.slides.some((s) => s.whole) && <Color label="Background color" help="Fills the space around a picture shown whole." value={p.ground} onChange={(ground) => set({ ground })} />}
    </>
  );
}

function StrengthFields<T extends Strength>({ value: s, onChange, pages }: { value: T; onChange: (s: T) => void; pages: Links[] }) {
  return (
    <>
      <Text label="Title" value={s.title} onChange={(title) => onChange({ ...s, title })} />
      <Text long label="Text" value={s.text} onChange={(text) => onChange({ ...s, text })} />
      <Check label="Show a link" value={Boolean(s.link)} onChange={(on) => onChange({ ...s, link: on ? { name: "", href: pages[0]?.href ?? "#work" } : undefined })} />
      {s.link && (
        <>
          <Text label="Link name" value={s.link.name} onChange={(name) => onChange({ ...s, link: { ...s.link!, name } })} />
          <LinkField value={s.link.href} onChange={(href) => onChange({ ...s, link: { ...s.link!, href } })} pages={pages} />
        </>
      )}
    </>
  );
}

type Props = { initial: HomeContent; pages: Links[]; library: LibraryPicture[]; view: string };

export function HomeEditor({ initial, pages, library, view }: Props) {
  const edit = useEdit({ section: "home", name: "New home", initial, check: checkHome, save: saveNewHome });
  const [open, setOpen] = useState("intro");
  const h = edit.value;
  const { set } = edit;
  /** Change one part of the page and leave the rest. */
  const part =
    <K extends keyof HomeContent>(key: K) =>
    (patch: Partial<HomeContent[K]>) =>
      set((v) => ({ ...v, [key]: { ...v[key], ...patch } }));
  const [intro, work, thinking, visuals, industries, strengths, people, wall, contact] = [part("intro"), part("work"), part("thinking"), part("visuals"), part("industries"), part("strengths"), part("people"), part("wall"), part("contact")];
  const swap = <T,>(list: T[], i: number, next: T) => list.map((x, j) => (j === i ? next : x));
  const four = [h.work.first, h.work.pair[0], h.work.pair[1], h.work.wide];
  const putFour = (p: Project[]) => work({ first: p[0], pair: [p[1], p[2]], wide: p[3] });
  const strengthList = [h.strengths.check, h.strengths.build, h.strengths.reach];

  const sections: Section[] = [
    {
      id: "intro",
      name: "Intro",
      at: "Intro",
      body: (
        <>
          <Text label="Name" value={h.intro.name} onChange={(name) => intro({ name })} />
          <Text label="Role" value={h.intro.role} onChange={(role) => intro({ role })} />
          <Text label="Where you work" help="Leave this empty to show only your role." value={h.intro.place ?? ""} onChange={(place) => intro({ place })} />
          <PictureField label="Portrait" value={h.intro.picture} onChange={(picture) => intro({ picture })} />
          <Text label="Headline, first line" value={h.intro.title[0]} onChange={(t) => intro({ title: swap(h.intro.title, 0, t) })} />
          <Text label="Headline, second line" help="The character stands after its last word." value={h.intro.title[1]} onChange={(t) => intro({ title: swap(h.intro.title, 1, t) })} />
          {["before the drawing", "before the dog", "before the smiley"].map((where, i) => (
            <Text key={where} label={`Small line, ${where}`} value={h.intro.lines[i]} onChange={(t) => intro({ lines: swap(h.intro.lines, i, t) })} />
          ))}
        </>
      ),
    },
    {
      id: "work",
      name: "Projects",
      at: "Projects",
      body: (
        <>
          <Text label="Heading" value={h.work.title} onChange={(title) => work({ title })} />
          <List noun="project" items={four} onChange={putFour} title={(p) => p.name} note={(p) => p.kind} thumb={(p) => p.slides[0]?.src}>
            {(p, put) => <ProjectFields value={p} onChange={put} pages={pages} />}
          </List>
        </>
      ),
    },
    {
      id: "small",
      name: "Smaller projects",
      at: "Smaller projects",
      body: (
        <List noun="project" max={8} items={h.work.small} onChange={(small) => work({ small })} title={(p) => p.name} note={(p) => p.kind} thumb={(p) => p.cover.src} add={() => ({ id: newId(), name: "", kind: "", href: pages[0]?.href ?? "", cover: EMPTY })}>
          {(p, put) => (
            <>
              <Text label="Name" value={p.name} onChange={(name) => put({ ...p, name })} />
              <Text label="Kind of work" value={p.kind} onChange={(kind) => put({ ...p, kind })} />
              <LinkField value={p.href} onChange={(href) => put({ ...p, href })} pages={pages} />
              <PictureField label="Cover" value={p.cover} onChange={(cover) => put({ ...p, cover })} />
            </>
          )}
        </List>
      ),
    },
    {
      id: "thinking",
      name: "Thinking",
      at: "Thinking",
      body: (
        <>
          <Text label="Heading" value={h.thinking.title} onChange={(title) => thinking({ title })} />
          {(["ride", "trip", "menu"] as const).map((key, i) => (
            <div key={key} className="space-y-5 border-t border-white/10 pt-6">
              <h3 className="text-base font-medium">{["JET, beside the ride request", "Urban, beside the tabs", "CareerEdge, beside the menu"][i]}</h3>
              <StrengthFields value={h.thinking[key]} onChange={(next) => thinking({ [key]: next })} pages={pages} />
            </div>
          ))}
        </>
      ),
    },
    {
      id: "visuals",
      name: "Visual work",
      at: "Visual work",
      body: (
        <>
          <Text label="Heading" value={h.visuals.title} onChange={(title) => visuals({ title })} />
          <List noun="picture" max={40} items={h.visuals.items} onChange={(items) => visuals({ items })} title={(v) => v.name} note={(v) => v.alt} thumb={(v) => v.src} add={() => ({ id: newId(), name: "", ...EMPTY })}>
            {(v, put) => (
              <>
                <Text label="Name" value={v.name} onChange={(name) => put({ ...v, name })} />
                <PictureField label="Picture" value={v} onChange={put} />
              </>
            )}
          </List>
        </>
      ),
    },
    {
      id: "industries",
      name: "Industries",
      at: "Industries",
      body: (
        <>
          <Text label="Heading" value={h.industries.title} onChange={(title) => industries({ title })} />
          <List noun="industry" max={20} items={h.industries.items} onChange={(items) => industries({ items })} title={(i) => i.name} note={(i) => i.work.map((w) => w.name).join(", ")} add={() => ({ name: "", work: [{ name: "", href: pages[0]?.href ?? "", peek: "" }] })}>
            {(ind, put) => (
              <>
                <Text label="Name" value={ind.name} onChange={(name) => put({ ...ind, name })} />
                <List noun="project" max={12} items={ind.work} onChange={(next) => put({ ...ind, work: next })} title={(w) => w.name} thumb={(w) => w.peek} add={() => ({ name: "", href: pages[0]?.href ?? "", peek: "" })}>
                  {(w, putWork) => (
                    <>
                      <Text label="Name" value={w.name} onChange={(name) => putWork({ ...w, name })} />
                      <LinkField value={w.href} onChange={(href) => putWork({ ...w, href })} pages={[...pages, ...h.visuals.items.map((v) => ({ name: `Picture, ${v.alt}`, href: `#v-${v.id}` }))]} />
                      <PeekField label="Picture on hover" value={w.peek} onChange={(peek) => putWork({ ...w, peek })} />
                    </>
                  )}
                </List>
              </>
            )}
          </List>
        </>
      ),
    },
    {
      id: "strengths",
      name: "Strengths",
      at: "Strengths",
      body: (
        <>
          <Text label="Heading" value={h.strengths.title} onChange={(title) => strengths({ title })} />
          <Text label="Line under the heading" value={h.strengths.line} onChange={(line) => strengths({ line })} />
          {strengthList.map((s, i) => {
            const key = (["check", "build", "reach"] as const)[i];
            return (
              <div key={key} className="space-y-5 border-t border-white/10 pt-6">
                <h3 className="text-base font-medium">{["AI, beside the demo", "Building, beside the color kit", "Marketing"][i]}</h3>
                <StrengthFields value={s} onChange={(next) => strengths({ [key]: next })} pages={pages} />
                {key === "reach" && <PictureField label="Picture" value={h.strengths.reach.picture} onChange={(picture) => strengths({ reach: { ...h.strengths.reach, picture } })} />}
              </div>
            );
          })}
        </>
      ),
    },
    {
      id: "people",
      name: "People",
      at: "People",
      body: (
        <>
          <Text label="Heading" value={h.people.title} onChange={(title) => people({ title })} />
          <Text label="Title" value={h.people.lead.title} onChange={(title) => people({ lead: { ...h.people.lead, title } })} />
          <Text long label="Text" value={h.people.lead.text} onChange={(text) => people({ lead: { ...h.people.lead, text } })} />
          <Text long label="Who I study" value={h.people.read} onChange={(read) => people({ read })} />
        </>
      ),
    },
    {
      id: "wall",
      name: "Kind words",
      at: "Kind words",
      body: (
        <>
          <List noun="quote" max={2} items={h.wall.words} onChange={(words) => wall({ words })} title={(w) => w.name} note={(w) => w.quote} add={() => ({ quote: "", name: "", from: "" })}>
            {(w, put) => (
              <>
                <Text long label="Quote" value={w.quote} onChange={(quote) => put({ ...w, quote })} />
                <Text label="Name" value={w.name} onChange={(name) => put({ ...w, name })} />
                <Text label="Role and company" value={w.from} onChange={(from) => put({ ...w, from })} />
              </>
            )}
          </List>
          <Text label="Button" value={h.wall.ask} onChange={(ask) => wall({ ask })} />
        </>
      ),
    },
    { id: "lake", name: "Coloring", at: "Coloring", body: <Text long label="Heading" value={h.lake.title} onChange={(title) => set((v) => ({ ...v, lake: { title } }))} /> },
    {
      id: "contact",
      name: "Contact",
      at: "Contact",
      body: (
        <>
          <Text long label="Heading" value={h.contact.title} onChange={(title) => contact({ title })} />
          <List noun="link" max={8} items={h.contact.links} onChange={(links) => contact({ links })} title={(l) => l.name} note={(l) => l.href.replace("mailto:", "")} add={() => ({ name: "", href: "" })}>
            {(l, put) => (
              <>
                <Text label="Name" value={l.name} onChange={(name) => put({ ...l, name })} />
                <Text
                  label="Address"
                  help="An email address or a web address."
                  value={l.href.replace("mailto:", "")}
                  onChange={(v) => put({ ...l, href: /^[^\s/:]+@[^\s/]*$/.test(v.trim()) ? `mailto:${v.trim()}` : v })}
                />
              </>
            )}
          </List>
        </>
      ),
    },
    {
      id: "page",
      name: "Page details",
      at: "Page details",
      body: (
        <>
          <Text label="Browser title" value={h.seo.title} onChange={(title) => set((v) => ({ ...v, seo: { ...v.seo, title } }))} />
          <Text long label="Search description" help="What people read under your name in search results." value={h.seo.description} onChange={(description) => set((v) => ({ ...v, seo: { ...v.seo, description } }))} />
        </>
      ),
    },
  ];

  return (
    <Library.Provider value={library}>
      <EditorShell title="New home" view={view} sections={sections} open={open} onOpen={setOpen} edit={edit} />
    </Library.Provider>
  );
}
