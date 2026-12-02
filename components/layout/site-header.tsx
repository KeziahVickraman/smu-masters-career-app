"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { APP_FEATURES } from "@/lib/features";
import { useProfiles } from "@/contexts/profile-context";

function isNavActive(pathname: string, href: string) {
  if (href === "/") {
    return pathname === "/";
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

function navLinkClass(active: boolean) {
  return `flex h-16 items-center border-b-[3px] border-t-[3px] border-t-transparent text-[0.9375rem] font-semibold transition-colors duration-150 focus-visible:outline-white ${
    active
      ? "border-b-gold-light text-white"
      : "border-b-transparent text-white/75 hover:text-white"
  }`;
}

export function SiteHeader() {
  const pathname = usePathname();
  const { activeProfile } = useProfiles();

  const profileHref = "/profile";
  const profileActive = isNavActive(pathname, profileHref) || isNavActive(pathname, "/onboarding");

  return (
    <header className="fixed inset-x-0 top-0 z-50 h-16 bg-primary text-white">
      <div className="mx-auto flex h-full max-w-[1200px] items-center justify-between px-6 md:px-12">
        <Link
          href="/"
          className="font-display text-[1.375rem] font-semibold leading-none text-white focus-visible:outline-white"
        >
          <span className="font-bold tracking-wide">SMU</span>{" "}
          <span className="text-gold-light">Career Companion</span>
        </Link>
        <nav className="flex items-center gap-6">
          <Link href="/" className={navLinkClass(isNavActive(pathname, "/"))}>
            Dashboard
          </Link>
          {APP_FEATURES.map((feature) => {
            const href = `/${feature.slug}`;
            return (
              <Link
                key={feature.slug}
                href={href}
                className={`${navLinkClass(isNavActive(pathname, href))} hidden sm:flex`}
              >
                {feature.title}
              </Link>
            );
          })}
          <Link
            href={profileHref}
            className={`${navLinkClass(profileActive)} hidden sm:flex items-center gap-2`}
          >
            Profile
            {activeProfile ? (
              <span className="max-w-[140px] truncate rounded-sm border border-white/25 bg-white/10 px-1.5 py-0.5 font-mono text-xs font-medium text-white">
                {activeProfile.user.target_role}
              </span>
            ) : (
              <span className="font-mono text-xs text-white/70">
                No profile
              </span>
            )}
          </Link>
        </nav>
      </div>
    </header>
  );
}
