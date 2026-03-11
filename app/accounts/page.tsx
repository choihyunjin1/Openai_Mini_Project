import { redirect } from "next/navigation";
import { AccountActions } from "@/components/account-actions";
import { AccountForm } from "@/components/account-form";
import { AppShell } from "@/components/app-shell";
import { listAccounts } from "@/lib/repositories";
import { getViewerEmail } from "@/lib/session";
import { formatDate, statusTone } from "@/lib/utils";

export default async function AccountsPage() {
  const email = await getViewerEmail();

  if (!email) {
    redirect("/login");
  }

  const accounts = await listAccounts(email);

  return (
    <AppShell
      email={email}
      title="Mailbox connections"
      description="Gmail, Yahoo, Naver 계정을 수동 IMAP 설정으로 연결하고 검증 및 동기화를 요청합니다."
    >
      <section className="grid two-column">
        <AccountForm />
        <article className="panel">
          <div className="section-head">
            <h3>Connected accounts</h3>
            <span className="muted">검증 후 워커 동기화를 큐에 추가할 수 있습니다.</span>
          </div>
          <div className="stack">
            {accounts.map((account) => (
              <div key={account.id} className="account-card">
                <div className="account-row">
                  <div>
                    <strong>{account.label}</strong>
                    <div className="table-sub">
                      {account.email} · {account.host}:{account.port}
                    </div>
                  </div>
                  <span className={statusTone(account.syncStatus)}>{account.syncStatus}</span>
                </div>
                <div className="inline-kv">
                  <span className="table-sub">Validated {formatDate(account.lastValidatedAt)}</span>
                  <span className="table-sub">Last sync {formatDate(account.lastSyncedAt)}</span>
                </div>
                <AccountActions id={account.id} />
              </div>
            ))}
          </div>
        </article>
      </section>
    </AppShell>
  );
}
