/**
 * ADMIN SIDEBAR
 * Fixed left rail navigation for the admin panel.
 * 220px wide, grouped by Content / Style / System.
 * Motion-animated gold sliding active indicator.
 * Mobile: hidden by default, hamburger overlay.
 */

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import { useAdmin } from "./admin-context";
import { canAccessAdminPath } from "@/lib/admin/permissions";
import {
  LayoutDashboard, Type, Layers, Navigation, Globe,
  BookOpen, Zap, Palette, Image, Volume2, Search,
  Link2, Layout, X, Menu, LogOut, ExternalLink,
  MessageSquare, Bookmark, FileText, Mail, Rocket,
  CalendarClock, Users, Send, Bot, Brain, Clapperboard, KeyRound, Crop,
  Keyboard, Briefcase, UserRound, House,
} from "lucide-react";
import { logout } from "@/app/admin/actions";

// ─── Navigation structure ──────────────────────────────────────────
const NAV_GROUPS = [
  {
    id: "content",
    label: "Content",
    items: [
      { number: 1,  label: "Dashboard",     path: "/admin",              icon: LayoutDashboard },
      { number: 2,  label: "New Home",      path: "/admin/home",          icon: House },
      { number: 3,  label: "New Projects",  path: "/admin/work",          icon: Layers },
      { number: 4,  label: "Copy",          path: "/admin/copy",          icon: Type },
      { number: 5,  label: "Case Studies",  path: "/admin/case-studies",  icon: FileText },
      { number: 6,  label: "Testimonials",  path: "/admin/testimonials",  icon: MessageSquare },
      { number: 7,  label: "Services",      path: "/admin/services",      icon: Briefcase },
      { number: 8,  label: "About",         path: "/admin/about",         icon: UserRound },
      { number: 9,  label: "Contacts",     path: "/admin/contacts",      icon: Mail },
      { number: 10, label: "Blog",          path: "/admin/blog",          icon: BookOpen },
      { number: 11, label: "Now",           path: "/admin/now",           icon: Zap },
      { number: 12, label: "Comments",      path: "/admin/comments",      icon: MessageSquare },
      { number: 13, label: "Bookmarks",     path: "/admin/bookmarks",     icon: Bookmark },
      { number: 14, label: "Knowledge",     path: "/admin/knowledge",     icon: BookOpen },
    ],
  },
  {
    id: "style",
    label: "Style",
    items: [
      { number: 15, label: "Theme",         path: "/admin/theme",         icon: Palette },
      { number: 16, label: "Media",         path: "/admin/media",         icon: Image },
      { number: 17, label: "Image System",  path: "/admin/image-system",  icon: Crop },
      { number: 18, label: "Sounds",        path: "/admin/sounds",        icon: Volume2 },
    ],
  },
  {
    id: "growth",
    label: "Growth OS",
    items: [
      { number: 19, label: "Growth OS",      path: "/admin/growth",        icon: Rocket },
      { number: 20, label: "Content Queue",  path: "/admin/content-queue", icon: CalendarClock },
      { number: 21, label: "Leads",          path: "/admin/leads",         icon: Users },
      { number: 22, label: "Outreach",       path: "/admin/outreach",      icon: Send },
      { number: 23, label: "Automations",    path: "/admin/automations",   icon: Bot },
      { number: 24, label: "Knowledge",      path: "/admin/knowledge",     icon: Brain },
      { number: 25, label: "Presentation Studio", path: "/admin/presentation-studio", icon: Clapperboard },
    ],
  },
  {
    id: "system",
    label: "System",
    items: [
      { number: 26, label: "Navigation",    path: "/admin/nav",           icon: Navigation },
      { number: 27, label: "Global",        path: "/admin/global",        icon: Globe },
      { number: 28, label: "Projects",      path: "/admin/projects",      icon: Layers },
      { number: 29, label: "Meta / SEO",    path: "/admin/meta",          icon: Search },
      { number: 30, label: "Integrations",  path: "/admin/integrations",  icon: Link2 },
      { number: 31, label: "Security",      path: "/admin/security",      icon: KeyRound },
      { number: 32, label: "Layout",        path: "/admin/layout-builder", icon: Layout },
    ],
  },
];

// ─── LogoutButton (server action form) ──────────────────────────────
function LogoutButton() {
  return (
    <form action={logout}>
      <button
        type="submit"
        className="w-full flex items-center gap-2.5 px-3 py-2.5 text-white/20 hover:text-red-400/60 transition-colors group"
      >
        <LogOut size={12} />
        <span className="text-[11px] font-['Instrument_Sans'] tracking-[0.08em] uppercase">
          Logout
        </span>
      </button>
    </form>
  );
}

type AttentionCounts = {
  contacts: number;
  commentsPending: number;
};

const EMPTY_COUNTS: AttentionCounts = { contacts: 0, commentsPending: 0 };
type AdminRole = "owner" | "content_manager";

function formatCount(value: number): string {
  if (value > 99) return "99+";
  return String(value);
}

// ─── NavItem ────────────────────────────────────────────────────────
function NavItem({
  item,
  isActive,
  attentionCount,
  onClick,
}: {
  item: (typeof NAV_GROUPS)[0]["items"][0];
  isActive: boolean;
  attentionCount?: number;
  onClick?: () => void;
}) {
  const Icon = item.icon;
  return (
    <Link
      href={item.path}
      onClick={onClick}
      className={`
        group relative flex items-center gap-3 px-3 py-2.5 transition-all duration-200
        ${isActive
          ? "text-white"
          : "text-white/35 hover:text-white/70"
        }
      `}
    >
      {/* Active gold bar */}
      {isActive && (
        <motion.span
          layoutId="sidebar-active-bar"
          className="absolute left-0 top-1 bottom-1 w-[2px] bg-[#ECFF95]"
          transition={{ type: "spring", stiffness: 400, damping: 35 }}
        />
      )}

      {/* Active bg highlight */}
      {isActive && (
        <span className="absolute inset-0 bg-white/[0.03]" />
      )}

      {/* Number */}
      <span
        className={`
          relative text-[9px] font-['Instrument_Sans'] tracking-widest w-4 shrink-0 text-right
          ${isActive ? "text-[#ECFF95]/60" : "text-white/15 group-hover:text-white/25"}
        `}
      >
        {String(item.number).padStart(2, "0")}
      </span>

      {/* Icon */}
      <Icon
        size={13}
        className={`relative shrink-0 ${isActive ? "text-[#ECFF95]" : ""}`}
      />

      {/* Label */}
      <span
        className={`
          relative text-[11px] font-['Instrument_Sans'] tracking-[0.08em] uppercase
          ${isActive ? "text-white" : ""}
        `}
      >
        {item.label}
      </span>

      {attentionCount && attentionCount > 0 ? (
        <span className="relative ml-auto inline-flex min-w-[20px] items-center justify-center border border-[#ECFF95]/35 bg-[#ECFF95]/12 px-1.5 py-0.5 text-[9px] font-['Instrument_Sans'] tracking-[0.08em] text-[#ECFF95]">
          {formatCount(attentionCount)}
        </span>
      ) : null}
    </Link>
  );
}

// ─── SidebarContent ────────────────────────────────────────────────
function SidebarContent({ onClose }: { onClose?: () => void }) {
  const pathname = usePathname();
  const { history } = useAdmin();
  const [counts, setCounts] = useState<AttentionCounts>(EMPTY_COUNTS);
  const [role, setRole] = useState<AdminRole>("owner");

  const currentPath = pathname ?? "";

  useEffect(() => {
    let mounted = true;

    async function loadCounts() {
      try {
        const res = await fetch("/api/admin/attention", { method: "GET", cache: "no-store" });
        if (!res.ok) return;
        const data = (await res.json()) as { ok?: boolean; counts?: Partial<AttentionCounts> };
        if (!mounted || !data?.ok || !data.counts) return;
        setCounts({
          contacts: typeof data.counts.contacts === "number" ? data.counts.contacts : 0,
          commentsPending:
            typeof data.counts.commentsPending === "number" ? data.counts.commentsPending : 0,
        });
      } catch {
        // Silent fail: badge counters are helpful but non-blocking.
      }
    }

    loadCounts();
    const timer = window.setInterval(loadCounts, 60000);
    return () => {
      mounted = false;
      window.clearInterval(timer);
    };
  }, []);

  useEffect(() => {
    let mounted = true;
    async function loadRole() {
      try {
        const res = await fetch("/api/admin/session", { method: "GET", cache: "no-store" });
        if (!res.ok) return;
        const data = (await res.json()) as { ok?: boolean; role?: AdminRole };
        if (!mounted || !data?.ok || !data.role) return;
        setRole(data.role);
      } catch {
        // Keep owner fallback if role lookup fails.
      }
    }
    loadRole();
    return () => {
      mounted = false;
    };
  }, []);

  function getAttentionCount(path: string): number | undefined {
    if (path === "/admin/contacts") return counts.contacts;
    if (path === "/admin/comments") return counts.commentsPending;
    return undefined;
  }

  const visibleGroups = NAV_GROUPS
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => canAccessAdminPath(role, item.path)),
    }))
    .filter((group) => group.items.length > 0);

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-5 py-5 border-b border-white/[0.06] flex items-center justify-between shrink-0">
        <div>
          <p className="font-['Anton'] text-[13px] tracking-[0.25em] text-white">ADMIN</p>
          <p className="text-[9px] tracking-[0.15em] text-white/25 font-['Instrument_Sans'] mt-0.5">
            derondsgnr
          </p>
        </div>
        <div className="flex items-center gap-2">
          {/* Online indicator */}
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#22c55e] opacity-40" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-[#22c55e]" />
          </span>
          {/* Mobile close */}
          {onClose && (
            <button
              onClick={onClose}
              className="ml-2 text-white/30 hover:text-white transition-colors"
            >
              <X size={14} />
            </button>
          )}
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4 px-3">
        {visibleGroups.map((group) => (
          <div key={group.id} className="mb-5">
            {/* Group label */}
            <p className="px-3 mb-1.5 text-[8px] tracking-[0.35em] text-[#ECFF95]/40 uppercase font-['Instrument_Sans']">
              {group.label}
            </p>

            {/* Items */}
            <div className="space-y-0.5">
              {group.items.map((item) => (
                <NavItem
                  key={item.path}
                  item={item}
                  attentionCount={getAttentionCount(item.path)}
                  isActive={
                    item.path === "/admin"
                      ? currentPath === "/admin"
                      : currentPath.startsWith(item.path)
                  }
                  onClick={onClose}
                />
              ))}
            </div>
          </div>
        ))}
      </nav>

      {/* History indicator */}
      {history.length > 0 && (
        <div className="mx-3 mb-3 px-3 py-2 bg-white/[0.02] border border-white/[0.05]">
          <p className="text-[9px] tracking-[0.12em] text-white/25 font-['Instrument_Sans'] uppercase">
            {history.length} change{history.length !== 1 ? "s" : ""} logged
          </p>
        </div>
      )}

      {/* Footer */}
      <div className="px-3 py-4 border-t border-white/[0.06] space-y-1 shrink-0">
        <div className="mb-2 border border-white/[0.05] bg-white/[0.015] px-3 py-2.5">
          <div className="mb-2 flex items-center gap-2 text-white/25">
            <Keyboard size={12} />
            <span className="text-[9px] font-['Instrument_Sans'] uppercase tracking-[0.14em]">
              Shortcuts
            </span>
          </div>
          <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-[9px] font-['Instrument_Sans'] uppercase tracking-[0.1em] text-white/22">
            <span>Cmd/Ctrl+S</span>
            <span className="text-right text-white/35">Save</span>
            <span>Esc</span>
            <span className="text-right text-white/35">Close</span>
            <span>Enter</span>
            <span className="text-right text-white/35">Open</span>
            <span>Double-click</span>
            <span className="text-right text-white/35">Edit</span>
          </div>
        </div>
        <Link
          href="/"
          target="_blank"
          className="flex items-center gap-2.5 px-3 py-2.5 text-white/25 hover:text-white/60 transition-colors group"
        >
          <ExternalLink size={12} />
          <span className="text-[11px] font-['Instrument_Sans'] tracking-[0.08em] uppercase">
            View Site
          </span>
        </Link>
        <LogoutButton />
      </div>
    </div>
  );
}

// ─── AdminSidebar (desktop) ────────────────────────────────────────
export function AdminSidebar() {
  return (
    <aside className="fixed left-0 top-0 h-full w-[220px] bg-[#121316] border-r border-white/[0.06] z-40 hidden lg:flex flex-col">
      <SidebarContent />
    </aside>
  );
}

// ─── MobileAdminNav ────────────────────────────────────────────────
export function MobileAdminNav() {
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* Mobile top bar */}
      <div className="lg:hidden fixed top-0 left-0 right-0 h-14 bg-[#121316] border-b border-white/[0.06] flex items-center justify-between px-4 z-40">
        <button
          onClick={() => setOpen(true)}
          className="text-white/50 hover:text-white transition-colors"
        >
          <Menu size={18} />
        </button>
        <span className="font-['Anton'] text-[12px] tracking-[0.25em] text-white">ADMIN</span>
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#22c55e] opacity-40" />
          <span className="relative inline-flex rounded-full h-2 w-2 bg-[#22c55e]" />
        </span>
      </div>

      {/* Mobile sidebar overlay */}
      <AnimatePresence>
        {open && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 bg-black/60 z-50 lg:hidden"
              onClick={() => setOpen(false)}
            />

            {/* Sidebar panel */}
            <motion.aside
              initial={{ x: -220 }}
              animate={{ x: 0 }}
              exit={{ x: -220 }}
              transition={{ type: "spring", stiffness: 400, damping: 35 }}
              className="fixed left-0 top-0 h-full w-[220px] bg-[#121316] border-r border-white/[0.06] z-50 flex flex-col lg:hidden"
            >
              <SidebarContent onClose={() => setOpen(false)} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
