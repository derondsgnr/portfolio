"use client";

import { useId, useState, type ReactNode } from "react";
import { CaretDown, CaretUp, PlusCircle, Trash } from "@phosphor-icons/react";
import type { Links } from "@/components/new-home/content";

/** Form parts for the page editors. One column, readable labels, the admin's own colors. */
export const box =
  "w-full bg-[#16171B] border border-white/15 px-3.5 py-2.5 text-[15px] leading-6 text-white font-['Instrument_Sans'] placeholder:text-white/35 focus:outline-none focus:border-[#ECFF95]/70";
export const quiet =
  "inline-flex items-center gap-2 border border-white/20 px-3.5 py-2 text-sm text-white/85 font-['Instrument_Sans'] hover:border-white/45 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#ECFF95] disabled:opacity-35";
const icon = "grid h-9 w-9 shrink-0 place-items-center text-white/60 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#ECFF95] disabled:opacity-20";

export function Field({ label, help, children }: { label: string; help?: string; children: (id: string) => ReactNode }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block font-['Instrument_Sans'] text-sm font-medium text-white/80">
        {label}
      </label>
      {children(id)}
      {help && <p className="mt-1.5 font-['Instrument_Sans'] text-[13px] leading-5 text-white/55">{help}</p>}
    </div>
  );
}

type TextProps = { label: string; value: string | undefined; onChange: (v: string) => void; help?: string; placeholder?: string; long?: boolean; disabled?: boolean };

export function Text({ label, value = "", onChange, help, placeholder, long, disabled }: TextProps) {
  return (
    <Field label={label} help={help}>
      {(id) =>
        long ? (
          <textarea id={id} rows={3} className={`${box} resize-y [field-sizing:content] min-h-[84px]`} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
        ) : (
          <input id={id} className={`${box} disabled:text-white/50`} value={value} placeholder={placeholder} disabled={disabled} onChange={(e) => onChange(e.target.value)} />
        )
      }
    </Field>
  );
}

/** Several paragraphs in one box, with an empty line between them. */
export function Paragraphs({ label, value, onChange }: { label: string; value: string[]; onChange: (v: string[]) => void }) {
  return <Text long label={label} help="Leave an empty line to start a new paragraph." value={value.join("\n\n")} onChange={(v) => onChange(v.split("\n\n"))} />;
}

export function Color({ label, value = "", onChange, help }: { label: string; value: string | undefined; onChange: (v: string) => void; help?: string }) {
  return (
    <Field label={label} help={help}>
      {(id) => (
        <div className="flex gap-2">
          <input type="color" aria-label={`Pick ${label.toLowerCase()}`} className="h-[46px] w-14 shrink-0 cursor-pointer border border-white/15 bg-[#16171B] p-1" value={/^#[0-9a-f]{6}$/i.test(value) ? value : "#e4e2dd"} onChange={(e) => onChange(e.target.value)} />
          <input id={id} className={box} value={value} placeholder="#e4e2dd" onChange={(e) => onChange(e.target.value)} />
        </div>
      )}
    </Field>
  );
}

export function Choice<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: { value: T; name: string }[]; onChange: (v: T) => void }) {
  return (
    <Field label={label}>
      {(id) => (
        <select id={id} className={box} value={value} onChange={(e) => onChange(e.target.value as T)}>
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.name}
            </option>
          ))}
        </select>
      )}
    </Field>
  );
}

export function Check({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-center gap-3 py-1 font-['Instrument_Sans'] text-sm text-white/80">
      <input type="checkbox" className="h-[18px] w-[18px] accent-[#ECFF95]" checked={value} onChange={(e) => onChange(e.target.checked)} />
      {label}
    </label>
  );
}

const SECTIONS: Links[] = [
  { name: "Home, projects", href: "#work" },
  { name: "Home, visual work", href: "#visuals" },
  { name: "Home, strengths", href: "#about" },
  { name: "Home, Mimiq", href: "#mimiq" },
  { name: "Home, contact", href: "#email" },
];

/** Choose a page by name, or type an address. */
export function LinkField({ label = "Goes to", value, onChange, pages }: { label?: string; value: string; onChange: (v: string) => void; pages: Links[] }) {
  const known = [...pages, ...SECTIONS];
  const [other, setOther] = useState(false);
  const typed = other || !known.some((k) => k.href === value);
  return (
    <div className="space-y-2">
      <Field label={label}>
        {(id) => (
          <select
            id={id}
            className={box}
            value={typed ? "other" : value}
            onChange={(e) => {
              setOther(e.target.value === "other");
              onChange(e.target.value === "other" ? "" : e.target.value);
            }}
          >
            {known.map((k) => (
              <option key={k.href} value={k.href}>
                {k.name}
              </option>
            ))}
            <option value="other">Another address</option>
          </select>
        )}
      </Field>
      {typed && <input className={box} aria-label={`${label}, address`} value={value} placeholder="https://" onChange={(e) => onChange(e.target.value)} />}
    </div>
  );
}

type ListProps<T> = {
  items: T[];
  onChange: (items: T[]) => void;
  title: (item: T, index: number) => string;
  note?: (item: T) => string | undefined;
  thumb?: (item: T) => string | undefined;
  /** What one of them is called, in the singular. */
  noun: string;
  add?: () => T;
  /** A reason this one cannot be removed right now. */
  keep?: (item: T) => string | undefined;
  min?: number;
  max?: number;
  children: (item: T, set: (item: T) => void, index: number) => ReactNode;
};

/** Rows that open in place. Move, remove and add. A removed row can be brought back. */
export function List<T>({ items, onChange, title, note, thumb, noun, add, keep, min = 1, max = 99, children }: ListProps<T>) {
  const [open, setOpen] = useState<number | null>(null);
  const [gone, setGone] = useState<{ item: T; index: number } | null>(null);
  const move = (from: number, to: number) => {
    const next = [...items];
    next.splice(to, 0, ...next.splice(from, 1));
    onChange(next);
    setGone(null);
    if (open === from) setOpen(to);
    else if (open === to) setOpen(from);
  };
  const remove = (index: number) => {
    setGone({ item: items[index], index });
    setOpen(null);
    onChange(items.filter((_, i) => i !== index));
  };
  const undo = gone && (
    <li className="flex items-center justify-between gap-4 py-2.5 font-['Instrument_Sans'] text-sm text-white/65" role="status">
      <span className="min-w-0 truncate">Removed {title(gone.item, gone.index) || `the ${noun}`}</span>
      <button
        type="button"
        className={quiet}
        onClick={() => {
          onChange([...items.slice(0, gone.index), gone.item, ...items.slice(gone.index)]);
          setGone(null);
        }}
      >
        Undo
      </button>
    </li>
  );
  return (
    <div>
      <ul className="divide-y divide-white/10 border-y border-white/10">
        {items.map((item, i) => {
          const name = title(item, i) || `New ${noun}`;
          const picture = thumb?.(item);
          return [
            gone?.index === i && <Slot key="gone">{undo}</Slot>,
            <li key={i}>
              <div className="flex items-center">
                <button type="button" aria-expanded={open === i} onClick={() => setOpen(open === i ? null : i)} className="flex min-w-0 flex-1 items-center gap-3 py-3 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#ECFF95]">
                  {thumb && (
                    <span className={`grid h-10 w-14 shrink-0 place-items-center overflow-hidden ${picture ? "bg-white/5" : ""}`}>
                      {/* eslint-disable-next-line @next/next/no-img-element -- small admin thumbnail from any address */}
                      {picture && <img src={picture} alt="" loading="lazy" className="h-full w-full object-cover" />}
                    </span>
                  )}
                  <span className="min-w-0">
                    <span className="block truncate font-['Instrument_Sans'] text-[15px] text-white">{name}</span>
                    {note?.(item) && <span className="block truncate font-['Instrument_Sans'] text-[13px] text-white/55">{note(item)}</span>}
                  </span>
                </button>
                <button type="button" className={icon} disabled={i === 0} aria-label={`Move ${name} up`} onClick={() => move(i, i - 1)}>
                  <CaretUp size={16} weight="bold" />
                </button>
                <button type="button" className={icon} disabled={i === items.length - 1} aria-label={`Move ${name} down`} onClick={() => move(i, i + 1)}>
                  <CaretDown size={16} weight="bold" />
                </button>
                {add && (
                  <button type="button" className={icon} disabled={items.length <= min || Boolean(keep?.(item))} title={keep?.(item)} aria-label={`Remove ${name}`} onClick={() => remove(i)}>
                    <Trash size={17} weight="fill" />
                  </button>
                )}
              </div>
              {open === i && (
                <div className="space-y-5 pb-7 pt-2 sm:pl-[68px]">
                  {children(item, (next) => onChange(items.map((x, j) => (j === i ? next : x))), i)}
                </div>
              )}
            </li>,
          ];
        })}
        {gone && gone.index >= items.length && undo}
      </ul>
      {add && items.length < max && (
        <button
          type="button"
          className={`${quiet} mt-4`}
          onClick={() => {
            setGone(null);
            onChange([...items, add()]);
            setOpen(items.length);
          }}
        >
          <PlusCircle size={18} weight="fill" /> Add {/^[aeiou]/.test(noun) ? "an" : "a"} {noun}
        </button>
      )}
    </div>
  );
}
const Slot = ({ children }: { children: ReactNode }) => <>{children}</>;
