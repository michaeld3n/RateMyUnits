"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  House,
  Compass,
  Instagram,
  BookOpen,
  Bookmark,
  UserRound,
  Building2,
  PanelLeftClose,
  PanelLeftOpen,
  Moon,
  Sun,
  Info,
} from "lucide-react";
import { CatalogueSearch } from "@/components/nightdesk/CatalogueSearch";
import { useTheme } from "@/contexts/ThemeContext";
import { useAccount } from "@/contexts/AccountContext";
import { createAccountHref } from "@/lib/account-navigation";
import { allUniversities } from "@/lib/universities";
export default function Header() {
  const path = usePathname(),
    { theme, toggleTheme } = useTheme(),
    { profile, session, loading } = useAccount();
  const campus = allUniversities.find(
    (c) => c.slug === profile?.university_slug,
  );
  const isHome = path === "/";
  const [innerCollapsed, setInnerCollapsed] = useState(false);
  const [homeOpen, setHomeOpen] = useState(false);
  const [headerHidden, setHeaderHidden] = useState(false);
  const collapsed = isHome ? !homeOpen : innerCollapsed;
  const trigger = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    try {
      setInnerCollapsed(localStorage.getItem("rmu-sidebar") === "collapsed");
    } catch {}
  }, []);
  useEffect(() => {
    setHeaderHidden(false);
    setHomeOpen(false);
    let lastY = Math.max(0, window.scrollY);
    function onScroll() {
      const y = Math.max(0, window.scrollY);
      if (y <= 8 || Math.abs(y - lastY) >= 8) {
        setHeaderHidden(y > 66 && y > lastY);
        lastY = y;
      }
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [path]);

  useEffect(() => {
    if (!isHome || !homeOpen) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      setHomeOpen(false);
      setHeaderHidden(false);
      trigger.current?.focus({ preventScroll: true });
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isHome, homeOpen]);

  function toggleSidebar() {
    if (isHome) {
      setHomeOpen(!homeOpen);
      return;
    }
    setInnerCollapsed(!innerCollapsed);
    try {
      localStorage.setItem(
        "rmu-sidebar",
        innerCollapsed ? "expanded" : "collapsed",
      );
    } catch {}
  }
  const groups = [
    {
      title: "Browse",
      items: [
        ["Home", "/", House],
        ["Explore", "/explore", Compass],
        ["About", "/about", Info],
      ],
    },
    {
      title: "Personal",
      items: [
        [
          "My Uni",
          campus ? "/university/" + campus.slug : "/account",
          Building2,
        ],
        ["My reviews", "/account/reviews", BookOpen],
        ["My saves", "/account/saves", Bookmark],
        ["My account", "/account", UserRound],
      ],
    },
  ] as const;
  const rail = (
    <div
      className="rail-area"
      data-overlay={isHome}
      data-collapsed={collapsed}
      inert={collapsed}
    >
      <aside id="nd-rail" className="nd-rail">
        {groups.map((g) => (
          <nav key={g.title} aria-label={g.title}>
            <small>{g.title}</small>
            {g.items.map(([label, href, Icon]) => (
              <Link
                aria-current={
                  path === href && (label !== "My Uni" || campus)
                    ? "page"
                    : undefined
                }
                aria-label={
                  label === "My Uni" && campus
                    ? label + " · " + campus.name
                    : label
                }
                title={label}
                onClick={() => {
                  if (isHome) setHomeOpen(false);
                }}
                href={
                  g.title === "Personal" && !session
                    ? createAccountHref(
                        label === "My Uni" ? "/account#university" : href,
                      )
                    : href
                }
                key={label}
              >
                <Icon size={19} />
                <span>
                  {label}
                  {label === "My Uni" && campus && <small>{campus.name}</small>}
                </span>
              </Link>
            ))}
          </nav>
        ))}
        <a
          className="rail-social"
          href="https://www.instagram.com/ratemyunits"
          target="_blank"
          rel="noopener noreferrer"
        >
          <Instagram size={17} />
          Instagram
        </a>
      </aside>
    </div>
  );
  return (
    <>
      <header
        className="nd-top"
        data-home={isHome}
        data-drawer={isHome && homeOpen}
        data-hidden={headerHidden && !homeOpen}
        onBlur={(e) => {
          if (
            homeOpen &&
            e.relatedTarget &&
            !e.currentTarget.contains(e.relatedTarget)
          )
            setHomeOpen(false);
        }}
      >
        <Link
          href="/"
          className="nd-home-logo"
          aria-label="RateMyUnits home"
          inert={homeOpen}
        >
          <img src="/rmu-mark-120.webp" width="36" height="36" alt="" />
        </Link>
        <button
          ref={trigger}
          className="nd-menu"
          type="button"
          title={collapsed ? "Show sidebar" : "Collapse sidebar"}
          aria-label={collapsed ? "Show sidebar" : "Collapse sidebar"}
          aria-controls="nd-rail"
          aria-expanded={!collapsed}
          onClick={toggleSidebar}
        >
          {collapsed ? <PanelLeftOpen /> : <PanelLeftClose />}
        </button>
        {isHome && (
          <>
            {homeOpen && (
              <div
                className="rail-backdrop"
                aria-hidden="true"
                onClick={() => {
                  setHomeOpen(false);
                  trigger.current?.focus({ preventScroll: true });
                }}
              />
            )}
            {rail}
          </>
        )}
        <div className="header-tools" inert={homeOpen}>
          <CatalogueSearch compact />
          <button
            className="theme-toggle"
            title="Switch colour theme"
            aria-label="Switch colour theme"
            onClick={toggleTheme}
          >
            {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <Link
            className="nd-user"
            href={session ? "/account" : createAccountHref()}
          >
            <UserRound size={16} />
            {profile?.username ||
              (session || loading ? "My account" : "Sign in")}
          </Link>
        </div>
      </header>
      {!isHome && rail}
    </>
  );
}
