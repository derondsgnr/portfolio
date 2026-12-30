"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { ArrowSquareOut, WarningCircle } from "@phosphor-icons/react";
import { useAdmin } from "@/components/admin/admin-context";
import { getAdminErrorMessage } from "@/lib/admin/feedback";
import { tidy, type Problem } from "@/components/new-home/check";
import { quiet } from "./fields";

export type Section = { id: string; name: string; /** Problems whose place starts with this belong here. */ at: string; body: ReactNode };

/** Holds the edit: what changed, what needs fixing, saving, and stepping back to an older save. */
export function useEdit<T>({ section, name, initial, check, save }: { section: string; name: string; initial: T; check: (v: unknown) => Problem[]; save: (v: T) => Promise<{ ok: boolean; error?: string }> }) {
  const { pushHistory, pendingRevert, clearPendingRevert } = useAdmin();
  const [saved, setSaved] = useState(initial);
  const [value, setValue] = useState(initial);
  const [state, setState] = useState<"idle" | "saving" | "saved">("idle");
  const [error, setError] = useState("");
  const clean = useMemo(() => tidy(value), [value]);
  const changed = useMemo(() => JSON.stringify(clean) !== JSON.stringify(saved), [clean, saved]);
  const problems = useMemo(() => (changed ? check(clean) : []), [changed, check, clean]);
  const busy = useRef(false);

  const set = useCallback((next: T | ((v: T) => T)) => {
    setState((s) => (s === "saving" ? s : "idle"));
    setValue(next);
  }, []);

  useEffect(() => {
    if (pendingRevert?.section !== section) return;
    setValue(pendingRevert.snapshot as T);
    clearPendingRevert();
  }, [pendingRevert, clearPendingRevert, section]);

  const run = useCallback(async () => {
    if (busy.current || !changed || problems.length) return;
    busy.current = true;
    setState("saving");
    setError("");
    const sent = value;
    const result = await save(clean).catch(() => ({ ok: false, error: "The save did not go through. Check your connection and try again." }));
    busy.current = false;
    if (!result.ok) {
      setState("idle");
      return setError(getAdminErrorMessage(result.error));
    }
    setSaved(clean);
    // Anything typed while it was saving stays, and still counts as unsaved.
    setValue((now) => (now === sent ? clean : now));
    setState("saved");
    pushHistory(section, name, `Saved ${name.toLowerCase()}`, clean);
  }, [changed, problems.length, value, save, clean, pushHistory, section, name]);

  useEffect(() => {
    if (state !== "saved") return;
    const rest = setTimeout(() => setState("idle"), 2500);
    return () => clearTimeout(rest);
  }, [state]);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (!(e.metaKey || e.ctrlKey) || e.key.toLowerCase() !== "s") return;
      e.preventDefault();
      void run();
    };
    const leave = (e: BeforeUnloadEvent) => changed && e.preventDefault();
    window.addEventListener("keydown", key);
    window.addEventListener("beforeunload", leave);
    return () => {
      window.removeEventListener("keydown", key);
      window.removeEventListener("beforeunload", leave);
    };
  }, [run, changed]);

  return { value, set, saved, changed, problems, state, error, run, discard: () => { setValue(saved); setError(""); } };
}

type Edit = Pick<ReturnType<typeof useEdit<unknown>>, "changed" | "problems" | "state" | "error" | "run" | "discard">;

export function EditorShell({ title, view, above, sections, open, onOpen, edit, onProblem }: { title: string; view?: string; above?: ReactNode; sections: Section[]; open: string; onOpen: (id: string) => void; edit: Edit; onProblem?: (p: Problem) => void }) {
  const { changed, problems, state, error, run, discard } = edit;
  const now = sections.find((s) => s.id === open) ?? sections[0];
  const of = (s: Section) => problems.filter((p) => p.at.startsWith(s.at));
  const here = of(now);
  const jump = () => {
    if (onProblem) return onProblem(problems[0]);
    const target = sections.find((s) => problems[0].at.startsWith(s.at));
    if (target) onOpen(target.id);
    window.scrollTo({ top: 0 });
  };
  return (
    <div className="mx-auto max-w-[1000px] pb-32 font-['Instrument_Sans'] text-white">
      {above}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-medium">{title}</h1>
        {view && (
          <a href={view} target="_blank" rel="noopener" className={quiet}>
            <ArrowSquareOut size={18} weight="fill" /> View page
          </a>
        )}
      </div>
      <div className="grid gap-x-12 gap-y-6 md:grid-cols-[190px_minmax(0,1fr)]">
        {sections.length > 1 && (
          <nav aria-label="Sections">
            <select aria-label="Section" className="w-full border border-white/15 bg-[#16171B] px-3.5 py-2.5 text-[15px] md:hidden" value={now.id} onChange={(e) => onOpen(e.target.value)}>
              {sections.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                  {of(s).length ? " (needs a fix)" : ""}
                </option>
              ))}
            </select>
            <ul className="sticky top-8 hidden md:block">
              {sections.map((s) => (
                <li key={s.id}>
                  <button type="button" aria-current={s === now} onClick={() => onOpen(s.id)} className={`flex w-full items-center justify-between px-3 py-2 text-left text-[15px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#ECFF95] ${s === now ? "bg-white/10 text-white" : "text-white/65 hover:text-white"}`}>
                    {s.name}
                    {of(s).length > 0 && <WarningCircle size={18} weight="fill" className="text-[#ffc861]" aria-label="Needs a fix" />}
                  </button>
                </li>
              ))}
            </ul>
          </nav>
        )}
        <section aria-label={now.name} className={`min-w-0 space-y-6 ${sections.length > 1 ? "" : "md:col-span-2"}`}>
          {here.length > 0 && (
            <ul className="space-y-1 bg-[#ffc861]/10 px-4 py-3 text-sm text-[#ffd58a]">
              {here.slice(0, 5).map((p, i) => (
                <li key={i}>
                  {p.at === now.at ? "" : `${p.at.slice(now.at.length).replace(/^, /, "")}: `}
                  {p.says}
                </li>
              ))}
              {here.length > 5 && <li>And {here.length - 5} more</li>}
            </ul>
          )}
          <div key={now.id} className="space-y-6">
            {now.body}
          </div>
        </section>
      </div>
      {(changed || state !== "idle" || error) && (
        <div className="fixed inset-x-0 bottom-0 z-30 px-3 pb-[max(12px,env(safe-area-inset-bottom))] lg:pl-[232px]">
          <div className="mx-auto flex max-w-[1000px] flex-wrap items-center gap-x-4 gap-y-2 border border-white/15 bg-[#24262B] px-4 py-3 shadow-[0_12px_40px_#0009]">
            {changed && (
              <button type="button" className={quiet} disabled={state === "saving"} onClick={discard}>
                Discard
              </button>
            )}
            <p aria-live="polite" className={`ml-auto min-w-0 text-sm ${error ? "text-[#ff9db8]" : "text-white/70"}`}>
              {error ? (
                error
              ) : state === "saving" ? (
                "Saving…"
              ) : problems.length ? (
                <button type="button" onClick={jump} className="text-[#ffd58a] underline underline-offset-4">
                  {problems.length === 1 ? "1 thing to fix" : `${problems.length} things to fix`}
                </button>
              ) : changed ? (
                "Unsaved changes"
              ) : (
                "Saved"
              )}
            </p>
            <button type="button" disabled={!changed || problems.length > 0 || state === "saving"} onClick={() => void run()} className="bg-[#ECFF95] px-6 py-2 text-[15px] font-medium text-[#121316] hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ECFF95] disabled:opacity-40">
              Save
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
