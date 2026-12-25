import Link from "next/link";
import { profile } from "@/content/profile";
import { HeaderFit } from "./header-fit";
import { SideSwitch } from "./side-switch";

export function SiteHeader() {
  return (
    <header className="site-header">
      <HeaderFit />
      <div className="site-header-row">
        <Link href="/" className="wordmark">{profile.name}</Link>
        <nav aria-label="Main">
          <Link href="/#projects">Projects</Link>
          <Link href="/#open-source">Open source</Link>
          <Link href="/#about">About</Link>
          <Link href="/#contact">Contact</Link>
        </nav>
        <a className="header-resume" href={profile.resume}>Résumé</a>
        <SideSwitch />
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <p>{profile.name}</p>
      <nav aria-label="Elsewhere">
        <a href={`mailto:${profile.email}`}>Email</a>
        {profile.links.map((link) => <a key={link.href} href={link.href}>{link.label}</a>)}
      </nav>
    </footer>
  );
}
