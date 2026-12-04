"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  LayoutDashboard,
  FolderKanban,
  Briefcase,
  Trophy,
  GraduationCap,
  Wrench,
  BadgeCheck,
  Image as ImageIcon,
  Inbox,
  UserRound,
  Settings,
  LogOut,
  Menu,
  ExternalLink,
} from "lucide-react";
import { signOut } from "@/lib/admin/actions";
import { ThemeToggle } from "@/components/site/theme";
import { cn } from "@/lib/utils";

const nav = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/projects", label: "Projects", icon: FolderKanban },
  { href: "/admin/experiences", label: "Experience", icon: Briefcase },
  { href: "/admin/achievements", label: "Achievements", icon: Trophy },
  { href: "/admin/education", label: "Education", icon: GraduationCap },
  { href: "/admin/skills", label: "Skills", icon: Wrench },
  { href: "/admin/certifications", label: "Certifications", icon: BadgeCheck },
  { href: "/admin/media", label: "Media library", icon: ImageIcon },
  { href: "/admin/messages", label: "Messages", icon: Inbox },
  { href: "/admin/profile", label: "Profile", icon: UserRound },
  { href: "/admin/settings", label: "Site settings", icon: Settings },
];

export function AdminSidebar({ email, unread }: { email: string; unread: number }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const active = (href: string) => (href === "/admin" ? pathname === href : pathname.startsWith(href));
  return (
    <aside className="border-b border-line bg-surface lg:sticky lg:top-0 lg:h-screen lg:border-r lg:border-b-0">
      <div className="flex h-16 items-center justify-between px-4 lg:px-5">
        <Link href="/admin" className="flex items-center gap-2 font-semibold">
          <span className="grid size-8 place-items-center rounded-lg bg-gradient-to-br from-accent to-accent-2 font-mono text-[10px] text-white">MKJ</span>
          Dashboard
        </Link>
        <div className="flex items-center">
          <ThemeToggle label="Toggle theme" />
          <button
            type="button"
            className="grid size-10 place-items-center rounded-full text-muted hover:bg-elevated lg:hidden"
            aria-expanded={open}
            aria-controls="admin-nav"
            aria-label="Toggle navigation"
            onClick={() => setOpen((v) => !v)}
          >
            <Menu className="size-5" aria-hidden />
          </button>
        </div>
      </div>
      <nav id="admin-nav" aria-label="Dashboard" className={cn("px-3 pb-4 lg:flex lg:h-[calc(100vh-4rem)] lg:flex-col", open ? "block" : "hidden lg:flex")}>
        <ul className="space-y-0.5">
          {nav.map(({ href, label, icon: Icon }) => (
            <li key={href}>
              <Link
                href={href}
                onClick={() => setOpen(false)}
                aria-current={active(href) ? "page" : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition",
                  active(href) ? "bg-accent/12 font-medium text-accent" : "text-muted hover:bg-elevated hover:text-fg",
                )}
              >
                <Icon className="size-4" aria-hidden />
                <span className="flex-1">{label}</span>
                {href === "/admin/messages" && unread > 0 && (
                  <span className="rounded-full bg-accent-strong px-1.5 text-[11px] font-semibold text-white">{unread}</span>
                )}
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-6 space-y-1 border-t border-line pt-4 lg:mt-auto">
          <a href="/en" target="_blank" rel="noopener" className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-muted hover:bg-elevated hover:text-fg">
            <ExternalLink className="size-4" aria-hidden /> View site
          </a>
          <p className="truncate px-3 py-1 text-xs text-muted" title={email}>
            {email}
          </p>
          <form action={signOut}>
            <button type="submit" className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-muted hover:bg-elevated hover:text-fg">
              <LogOut className="size-4" aria-hidden /> Sign out
            </button>
          </form>
        </div>
      </nav>
    </aside>
  );
}
