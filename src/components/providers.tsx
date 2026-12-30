"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { GlobalSidebar } from "./v2/global-sidebar";
import { Navbar } from "./navbar";
import { BookingProvider } from "./v2/booking-context";
import { BookingDrawer } from "./v2/booking-drawer";
import { SiteConfigProvider } from "@/contexts/site-config-context";
import { TestimonialsProvider } from "@/contexts/testimonials-context";
import { ScrollAffordances } from "./v2/shared/scroll-affordances";
import type { TestimonialItem } from "@/lib/content/testimonials";
import { useArmAudio } from "@/hooks/useSound";
import type { NavItem } from "@/lib/content/nav";
import type { GlobalConfig } from "@/lib/content/global";
import type { SoundsConfig } from "@/lib/content/sounds";

type ProvidersProps = {
  children: React.ReactNode;
  nav?: NavItem[];
  global?: GlobalConfig;
  sounds?: SoundsConfig;
  testimonials?: TestimonialItem[];
  logo?: string;
  hiddenPaths?: string[];
};

export function Providers({ children, nav = [], global: globalConfig, sounds, testimonials = [], logo, hiddenPaths = [] }: ProvidersProps) {
  useArmAudio();
  useEffect(() => {
    if (sounds && typeof window !== "undefined") {
      (window as unknown as { __SOUNDS__?: SoundsConfig }).__SOUNDS__ = sounds;
    }
  }, [sounds]);
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith("/admin") ?? false;
  const isPreview = pathname?.startsWith("/preview") ?? false;
  const isHomepage = pathname === "/";
  // The new home, its project pages, Work, Craft and Now bring their own bar, a white page and their own movement. They must also stay out of the
  // overflow-x wrapper below, which would stop the bar from sticking.
  const isNewHome = ["/", "/work", "/craft", "/now"].includes(pathname ?? "") || (pathname?.startsWith("/work/") ?? false);

  // Show sidebar on all pages except: homepage (variation has its own),
  // admin panel, and /preview/* routes (each variation handles its own nav)
  const showSidebar = !isAdmin && !isPreview && !isHomepage;

  const effectiveNav = nav.length > 0 ? nav : ([{ label: "Work", path: "/work" }, { label: "Craft", path: "/craft" }, { label: "Writing", path: "/blog" }, { label: "About", path: "/about" }, { label: "Now", path: "/now" }] as NavItem[]);
  const effectiveGlobal = globalConfig ?? {
    socialLinks: [{ label: "Twitter / X", url: "https://twitter.com/derondsgnr" }, { label: "LinkedIn", url: "https://linkedin.com/in/derondsgnr" }, { label: "Dribbble", url: "https://dribbble.com/derondsgnr" }],
    footerCopyright: "© 2025 DERONDSGNR",
    footerTagline: "Designed & built by hand",
    ctaButtonLabel: "Book a call",
    cinematicEnabled: false,
  } as GlobalConfig;

  if (isNewHome) return <>{children}</>;

  return (
    <SiteConfigProvider nav={effectiveNav} global={effectiveGlobal} logo={logo} hiddenPaths={hiddenPaths}>
    <TestimonialsProvider testimonials={testimonials}>
    <BookingProvider>
      <div className="old-frame relative min-h-screen text-white overflow-x-hidden" style={{ backgroundColor: "var(--color-background)" }}>
        {showSidebar && <GlobalSidebar />}
        {!isAdmin && !isPreview && <Navbar />}
        <AnimatePresence mode="wait">
          <motion.div
            // One key for the whole admin. A new one per page rebuilt it after every move, losing reverts and fast typing.
            key={isAdmin ? "admin" : (pathname ?? "root")}
            initial={isAdmin ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={isAdmin ? { opacity: 1 } : { opacity: 0 }}
            transition={{ duration: isAdmin ? 0 : 0.4, ease: [0.25, 0.46, 0.45, 0.94] }}
            className={showSidebar ? "old-page lg:ml-[260px]" : "old-page"}
          >
            {children}
          </motion.div>
        </AnimatePresence>
        <BookingDrawer />
        {!isAdmin && <ScrollAffordances />}
      </div>
    </BookingProvider>
    </TestimonialsProvider>
    </SiteConfigProvider>
  );
}
