"use client";

import { createContext, useContext, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { Images, XCircle } from "@phosphor-icons/react";
import { CloudinaryUploadField } from "@/components/admin/cloudinary-upload-field";
import type { Picture } from "@/components/new-home/content";
import { Text, box, quiet } from "./fields";

export type LibraryPicture = { src: string; name: string; width?: number; height?: number };
export const Library = createContext<LibraryPicture[]>([]);

/** The page needs a picture's real size to hold its place while it loads. */
const measure = (src: string) =>
  new Promise<{ width: number; height: number }>((done, fail) => {
    const img = new window.Image();
    img.onload = () => (img.naturalWidth ? done({ width: img.naturalWidth, height: img.naturalHeight }) : fail());
    img.onerror = fail;
    img.src = src;
  });

function Picker({ onPick, label }: { onPick: (p: { src: string; width: number; height: number; name: string }) => void; label: string }) {
  const library = useContext(Library);
  const [open, setOpen] = useState(false);
  const [find, setFind] = useState("");
  const [address, setAddress] = useState("");
  const [error, setError] = useState("");
  const pick = async (p: LibraryPicture) => {
    setError("");
    if (!/^(https:\/\/|\/(?!\/))/.test(p.src)) return setError("The address should start with https://");
    try {
      const size = p.width && p.height ? { width: p.width, height: p.height } : await measure(p.src);
      onPick({ src: p.src, name: p.name, ...size });
      setOpen(false);
      setAddress("");
    } catch {
      setError("That picture did not load. Check the address and try again.");
    }
  };
  const shown = library.filter((p) => `${p.name} ${p.src}`.toLowerCase().includes(find.trim().toLowerCase()));
  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger className={quiet}>
        <Images size={18} weight="fill" /> {label}
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[80] bg-black/70" />
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed inset-x-0 bottom-0 z-[81] flex max-h-[88dvh] flex-col rounded-t-[14px] bg-[#1C1D21] text-white sm:inset-auto sm:left-1/2 sm:top-1/2 sm:w-[min(860px,92vw)] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-[6px]"
        >
          <div className="flex items-center justify-between px-5 pb-3 pt-4">
            <Dialog.Title className="font-['Instrument_Sans'] text-lg font-medium">Choose a picture</Dialog.Title>
            <Dialog.Close aria-label="Close" className="text-white/60 hover:text-white">
              <XCircle size={30} weight="fill" />
            </Dialog.Close>
          </div>
          <div className="space-y-4 overflow-y-auto px-5 pb-6">
            <CloudinaryUploadField accept="image/*" label="Upload a new picture" onUploaded={(r) => void pick({ src: r.secure_url, name: "", width: r.width, height: r.height })} />
            <div className="flex gap-2">
              <input className={box} aria-label="Picture address" placeholder="Or paste a picture address, https://" value={address} onChange={(e) => setAddress(e.target.value)} />
              <button type="button" className={quiet} disabled={!address.trim()} onClick={() => void pick({ src: address.trim(), name: "" })}>
                Use
              </button>
            </div>
            {error && (
              <p role="alert" className="font-['Instrument_Sans'] text-sm text-[#ff9db8]">
                {error}
              </p>
            )}
            <input className={box} aria-label="Find a picture" placeholder="Find one you already have" value={find} onChange={(e) => setFind(e.target.value)} />
            {shown.length ? (
              <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {shown.map((p) => (
                  <li key={p.src}>
                    <button type="button" onClick={() => void pick(p)} className="block w-full text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#ECFF95]">
                      {/* eslint-disable-next-line @next/next/no-img-element -- admin thumbnail from any address */}
                      <img src={p.src} alt="" loading="lazy" className="aspect-[4/3] w-full bg-white/5 object-cover" />
                      <span className="mt-1.5 block truncate font-['Instrument_Sans'] text-[13px] text-white/65">{p.name}</span>
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="py-6 font-['Instrument_Sans'] text-sm text-white/60">No picture has that name.</p>
            )}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export function PictureField<T extends Picture>({ label, value, onChange }: { label: string; value: T; onChange: (v: T) => void }) {
  return (
    <div className="space-y-4">
      <div>
        <p className="mb-1.5 font-['Instrument_Sans'] text-sm font-medium text-white/80">{label}</p>
        <div className="flex flex-wrap items-end gap-4">
          {value.src && (
            // eslint-disable-next-line @next/next/no-img-element -- admin preview from any address
            <img src={value.src} alt="" className="max-h-44 max-w-full bg-white/5 sm:max-w-[320px]" />
          )}
          <Picker label={value.src ? "Change" : "Choose a picture"} onPick={({ src, width, height, name }) => onChange({ ...value, src, width, height, alt: value.src === src ? value.alt : name })} />
        </div>
      </div>
      {value.src && <Text label="Description" help="Read aloud to people who cannot see the picture." value={value.alt} onChange={(alt) => onChange({ ...value, alt })} />}
    </div>
  );
}

/** A picture where only the address is kept. */
export function PeekField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div>
      <p className="mb-1.5 font-['Instrument_Sans'] text-sm font-medium text-white/80">{label}</p>
      <div className="flex flex-wrap items-end gap-4">
        {/* eslint-disable-next-line @next/next/no-img-element -- admin preview from any address */}
        {value && <img src={value} alt="" className="max-h-28 bg-white/5" />}
        <Picker label={value ? "Change" : "Choose a picture"} onPick={({ src }) => onChange(src)} />
      </div>
    </div>
  );
}
