"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import "./public-navigation.css";

const links = [
  { href: "/opportunities", label: "Internships" },
  { href: "/#how-it-works", label: "How it works" },
  { href: "/#about", label: "About" },
  { href: "/#contact", label: "Contact" },
];

export function PublicNavigation({ signedIn, mainSiteUrl }: { signedIn: boolean; admin: boolean; mainSiteUrl: string }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [hash, setHash] = useState("");
  const toggle = useRef<HTMLButtonElement>(null);
  const header = useRef<HTMLElement>(null);
  const closeMenus = () => setOpen(false);
  // A closing panel can still be painted during its CSS transition, but must not accept focus.
  const setPanel = useCallback((node: HTMLDivElement | null) => {
    if (node) node.inert = !open;
  }, [open]);

  useEffect(() => {
    const update = () => setHash(window.location.hash);
    update();
    window.addEventListener("hashchange", update);
    return () => window.removeEventListener("hashchange", update);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const dismiss = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        toggle.current?.focus();
      }
    };
    const outside = (event: PointerEvent) => {
      if (!header.current?.contains(event.target as Node)) setOpen(false);
    };
    const desktop = window.matchMedia("(min-width: 1000px)");
    const resize = () => setOpen(false);
    document.addEventListener("keydown", dismiss);
    document.addEventListener("pointerdown", outside);
    desktop.addEventListener("change", resize);
    return () => {
      document.removeEventListener("keydown", dismiss);
      document.removeEventListener("pointerdown", outside);
      desktop.removeEventListener("change", resize);
    };
  }, [open]);

  const current = (href: string) => {
    if (href.includes("#")) return pathname === "/" && hash === href.slice(1) ? "location" : undefined;
    return pathname === href || pathname.startsWith(`${href}/`) ? "page" : undefined;
  };

  const selectLink = (href: string) => {
    closeMenus();
    setHash(href.includes("#") ? href.slice(1) : "");
  };

  const accountActions = (
    <>
      <a href={mainSiteUrl} className="public-account-link" onClick={closeMenus}>Main website <span aria-hidden="true">↗</span></a>
      {!signedIn && <Link href="/auth/login" className="public-account-link" onClick={closeMenus}>Log in</Link>}
      <Link href={signedIn ? "/dashboard" : "/auth/sign-up"} className="btn btn-primary public-header-cta" onClick={closeMenus}>
        {signedIn ? "Dashboard" : "Sign up"}
      </Link>
    </>
  );

  return (
    <header ref={header} className={`public-header origin-nav sticky z-40${pathname === "/" ? " origin-nav-home" : ""}`} onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) closeMenus(); }}>
      <div className="public-header-inner">
        <Link href="/" aria-label="Jalanin Internships — home" className="public-brand" onClick={closeMenus}>
          <Image src="/logo.png" alt="Jalanin Internship Programme" width={2996} height={688} priority sizes="(max-width: 520px) 148px, (max-width: 1739px) calc(136px + 2.3vw), 176px" className="public-nav-logo" />
        </Link>
        <nav aria-label="Primary" className="public-nav-index">
          {links.map(({ href, label }) => (
            <Link key={href} href={href} aria-current={current(href)} className="public-nav-link" onClick={() => selectLink(href)}>
              {label}
            </Link>
          ))}
        </nav>
        <div className="public-account">{accountActions}</div>
        <button ref={toggle} type="button" className="public-menu-toggle" aria-expanded={open} aria-controls="public-mobile-navigation" onClick={() => setOpen((previous) => !previous)}>
          {open ? "Close" : "Menu"}
          <span className="public-menu-icon" aria-hidden="true"><span /><span /></span>
        </button>
      </div>
      <div ref={setPanel} id="public-mobile-navigation" hidden={!open} className="public-mobile-panel">
        <nav aria-label="Mobile">
          <ul className="public-mobile-links">
            {links.map(({ href, label }) => (
              <li key={href}>
                <Link href={href} className="public-mobile-link" aria-current={current(href)} onClick={() => selectLink(href)}>
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="public-mobile-account">{accountActions}</div>
      </div>
    </header>
  );
}
