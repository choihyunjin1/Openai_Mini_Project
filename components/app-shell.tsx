import Link from "next/link";
import type { ReactNode } from "react";
import { SignOutButton } from "@/components/sign-out-button";
import { isDemoMode } from "@/lib/env";

const nav = [
  { href: "/", label: "Dashboard" },
  { href: "/accounts", label: "Accounts" }
] as const;

export function AppShell({
  email,
  title,
  description,
  children
}: {
  email: string;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div>
          <p className="eyebrow">Mail Shield Lab</p>
          <h1>Attachment-aware phishing review</h1>
          <p className="sidebar-copy">
            Google 로그인 후 다중 메일 계정을 연결하고, 첨부파일까지 분석해 위험 메일을 자동 격리합니다.
          </p>
        </div>
        <nav className="nav">
          {nav.map((item) => (
            <Link key={item.href} className="nav-link" href={item.href}>
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="sidebar-footer">
          <div>
            <div className="eyebrow">Signed in</div>
            <strong>{email}</strong>
          </div>
          {isDemoMode ? <span className="badge badge-review">DEMO MODE</span> : <SignOutButton />}
        </div>
      </aside>
      <main className="content">
        <header className="page-header">
          <div>
            <p className="eyebrow">Mini Hackathon</p>
            <h2>{title}</h2>
          </div>
          <p className="page-description">{description}</p>
        </header>
        {children}
      </main>
    </div>
  );
}
