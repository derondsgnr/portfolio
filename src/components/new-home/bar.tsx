import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import type { HomeContent } from "./content";

export function Go({
  href,
  className,
  children,
  ...rest
}: {
  href: string;
  className?: string;
  children: ReactNode;
  "aria-label"?: string;
  "data-peek"?: string;
}) {
  if (href.startsWith("#") || href.startsWith("http") || href.startsWith("mailto:"))
    return (
      <a href={href} className={className} {...(href.startsWith("http") && { target: "_blank", rel: "noopener" })} {...rest}>
        {children}
      </a>
    );
  return (
    <Link href={href} className={className} {...rest}>
      {children}
    </Link>
  );
}

/** `home` is where the sections live. It is empty on the home page itself. `night` is for pages with a character to send to sleep. */
export function Bar({ me, home = "", night = !home }: { me: HomeContent["intro"]; home?: string; night?: boolean }) {
  // Project pages have no characters, so there it is the time and nothing more.
  const Clock = night ? "button" : "span";
  return (
    <div className={home ? "bar" : "bar alone"}>
      <Go className="me" href={home || "#top"} aria-label={home ? `${me.name}, home` : undefined}>
        <Image src={me.picture.src} width={32} height={32} alt="" />
        <span>{me.name}</span>
      </Go>
      <Clock className="now sky-day" {...(night && { type: "button" as const, "aria-label": "Make it night" })}>
        <svg className="sun" viewBox="0 0 18 18" aria-hidden="true">
          <circle cx="9" cy="9" r="5.5" fill="#ffb21a" />
        </svg>
        <svg className="moon" viewBox="0 0 18 18" aria-hidden="true">
          <path d="M12.5 13.6A6.6 6.6 0 0 1 8 2.4 6.7 6.7 0 1 0 15.6 11a6.6 6.6 0 0 1-3.1 2.6Z" fill="#6a5cd6" />
        </svg>
        <span>
          <span className="time" />
          <span className="in"> in Lagos</span>
        </span>
      </Clock>
      <nav aria-label="Sections">
        <Go href={`${home}#work`}>Work</Go>
        <Go href={`${home}#visuals`}>Visuals</Go>
        <Go href={`${home}#about`}>About</Go>
        <Go href={`${home}#email`}>Contact</Go>
      </nav>
    </div>
  );
}
