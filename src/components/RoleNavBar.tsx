"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { RoleNavItem, UserRole } from "@/lib/auth/roles";
import { STRINGS } from "@/lib/strings";

interface SessionUser {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
}

interface MeResponse {
  user: SessionUser;
  navItems: RoleNavItem[];
}

export function RoleNavBar() {
  const pathname = usePathname();
  const router = useRouter();
  const [session, setSession] = useState<MeResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSigningOut, setIsSigningOut] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadSession() {
      try {
        const response = await fetch("/api/auth/me", { cache: "no-store" });
        if (!response.ok) {
          if (active) setSession(null);
          return;
        }
        const data = (await response.json()) as MeResponse;
        if (active) setSession(data);
      } finally {
        if (active) setIsLoading(false);
      }
    }

    void loadSession();
    return () => {
      active = false;
    };
  }, []);

  async function handleSignOut() {
    setIsSigningOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/login");
      router.refresh();
    } finally {
      setIsSigningOut(false);
    }
  }

  return (
    <header
      className="border-b"
      style={{
        backgroundColor: "var(--color-surface)",
        borderColor: "var(--color-border)",
      }}
    >
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-6 py-4">
        <div className="flex items-center gap-6">
          <Link href="/dashboard" className="text-base font-bold">
            {STRINGS.app.defaultName}
          </Link>

          <nav aria-label="Role navigation" className="flex flex-wrap gap-2">
            {isLoading && (
              <span
                className="text-sm"
                style={{ color: "var(--color-text-muted)" }}
              >
                {STRINGS.auth.loadingNav}
              </span>
            )}

            {!isLoading &&
              session?.navItems.map((item) => {
                const isActive =
                  pathname === item.href ||
                  pathname.startsWith(`${item.href}/`);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="rounded-lg px-3 py-1.5 text-sm font-medium transition-opacity"
                    style={
                      isActive
                        ? {
                            backgroundColor: "var(--color-primary)",
                            color: "var(--color-surface)",
                          }
                        : {
                            color: "var(--color-text)",
                          }
                    }
                  >
                    {STRINGS.nav[item.labelKey]}
                  </Link>
                );
              })}
          </nav>
        </div>

        {session && (
          <div className="flex items-center gap-3">
            <div className="text-right text-sm">
              <p className="font-medium leading-tight">
                {session.user.fullName}
              </p>
              <span
                className="inline-block rounded-full px-2 py-0.5 text-xs font-semibold"
                style={{
                  backgroundColor: "var(--color-success-bg)",
                  color: "var(--color-success-text)",
                }}
              >
                {STRINGS.roles[session.user.role]}
              </span>
            </div>

            <button
              type="button"
              onClick={() => void handleSignOut()}
              disabled={isSigningOut}
              className="rounded-lg border px-3 py-1.5 text-sm font-medium transition-opacity disabled:opacity-50"
              style={{
                borderColor: "var(--color-border)",
                color: "var(--color-text)",
              }}
            >
              {isSigningOut
                ? STRINGS.auth.signingOutButton
                : STRINGS.auth.signOutButton}
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
