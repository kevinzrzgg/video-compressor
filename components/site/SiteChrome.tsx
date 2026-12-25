"use client";
import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import type { Route, SiteConfig } from "../../lib/site-config";
import { Container, Footer, Header } from "../Layout";
import { AccountArea } from "../AccountArea";
import { uiStringsFor } from "../../lib/ui-strings";

type LinkItem = { label: string; href: string };

function NavLink({ item, currentPath }: { item: LinkItem; currentPath?: string }) {
  const pathname = usePathname();
  const here = (currentPath ?? pathname ?? "").replace(/\/$/, "");
  const current = here === item.href.replace(/\/$/, "");
  return (
    <Link href={item.href} aria-current={current ? "page" : undefined}>
      {item.label}
    </Link>
  );
}

function Brand({ config, light }: { config: SiteConfig; light?: boolean }) {
  return (
    <Link href="/" className="brand" aria-label={config.brandName}>
      <img className="brand-mark" src={config.brandLogo ?? "/brand/logo.svg"} alt="" width="28" height="28" />
      {config.brandName}
    </Link>
  );
}

export function SiteHeader({ config, route, currentPath, children }: { config: SiteConfig; route?: Route; currentPath?: string; children?: ReactNode }) {
  const t = uiStringsFor(config.language);
  const nav = (config.nav ?? []) as LinkItem[];
  const links = nav.map((item) => <NavLink key={item.href} item={item} currentPath={currentPath ?? route?.path} />);
  return (
    <Header
      className="vc-header"
      menuLabel={t.menuLabel}
      brand={<Brand config={config} light />}
      links={links}
      actions={
        <>
          {children}
          <AccountArea />
        </>
      }
    />
  );
}

export function SiteFooter({ config }: { config: SiteConfig }) {
  const t = uiStringsFor(config.language);
  const groups = (config.footerGroups ?? []) as { title: string; links: LinkItem[] }[];
  const year = new Date().getFullYear();
  return (
    <Footer
      className="vc-footer"
      smallprint={
        <>
          <p>
            © {year} {config.brandName}. {config.footerNote ?? ""}
          </p>
          <ul className="vc-fine">
            <li>{t.trustBrowser}</li>
            <li>{t.trustNoUpload}</li>
            <li>{t.trustNoWatermark}</li>
          </ul>
        </>
      }
    >
      <div>
        <Brand config={config} />
        <p style={{ maxWidth: "38ch", marginTop: 12, color: "var(--text-on-field-quiet)", fontSize: 16 }}>
          {t.footerTagline}
        </p>
      </div>
      {groups.map((group) => (
        <div key={group.title}>
          <h2>{group.title}</h2>
          <ul>
            {group.links.map((item) => (
              <li key={item.href}>
                <Link href={item.href}>{item.label}</Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </Footer>
  );
}

export function PageShell({ config, route, children }: { config: SiteConfig; route?: Route; children: ReactNode }) {
  return (
    <div className="wrap">
      <a className="skip" href="#main">
        Skip to content
      </a>
      <SiteHeader config={config} route={route} />
      <main id="main">{children}</main>
      <SiteFooter config={config} />
    </div>
  );
}

export { Container };
