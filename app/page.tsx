import { redirect } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { DashboardMetric } from "@/components/dashboard-metric";
import { MessageList } from "@/components/message-list";
import { getDashboard } from "@/lib/repositories";
import { getViewerEmail } from "@/lib/session";
import { formatDate, statusTone } from "@/lib/utils";

export default async function DashboardPage() {
  const email = await getViewerEmail();

  if (!email) {
    redirect("/login");
  }

  const dashboard = await getDashboard(email);

  return (
    <AppShell
      email={email}
      title="Threat dashboard"
      description="최근 동기화 결과와 첨부파일 기반 피싱 징후를 한 화면에서 확인합니다."
    >
      <section className="grid metrics-grid">
        <DashboardMetric label="Connected Accounts" value={dashboard.totals.accounts} detail="실제 메일함 연결 수" />
        <DashboardMetric label="Queued Jobs" value={dashboard.totals.queuedJobs} detail="워커가 처리할 동기화 작업" />
        <DashboardMetric label="Quarantined" value={dashboard.totals.quarantined} detail="자동 격리된 고위험 메일" />
        <DashboardMetric label="Suspicious" value={dashboard.totals.suspicious} detail="검토가 필요한 메시지" />
      </section>

      <section className="grid two-column">
        <article className="panel">
          <div className="section-head">
            <h3>Mailbox status</h3>
            <span className="muted">Google 로그인과 별도로 IMAP 계정을 연결합니다.</span>
          </div>
          <div className="stack">
            {dashboard.accounts.map((account) => (
              <div key={account.id} className="account-row">
                <div>
                  <strong>{account.label}</strong>
                  <div className="table-sub">
                    {account.email} · {account.host}:{account.port}
                  </div>
                </div>
                <div className="align-right">
                  <span className={statusTone(account.syncStatus)}>{account.syncStatus}</span>
                  <div className="table-sub">{formatDate(account.lastSyncedAt)}</div>
                </div>
              </div>
            ))}
          </div>
        </article>

        <article className="panel">
          <div className="section-head">
            <h3>Recent sync jobs</h3>
            <span className="muted">워커가 처리한 메일 수집 작업</span>
          </div>
          <div className="stack">
            {dashboard.jobs.map((job) => (
              <div key={job.id} className="account-row">
                <div>
                  <strong>{job.mode}</strong>
                  <div className="table-sub">
                    Messages {job.messagesCreated} · Findings {job.findingsCreated}
                  </div>
                </div>
                <div className="align-right">
                  <span className={statusTone(job.status === "FAILED" ? "ERROR" : job.status === "SUCCEEDED" ? "VALID" : "PENDING")}>
                    {job.status}
                  </span>
                  <div className="table-sub">{formatDate(job.completedAt || job.requestedAt)}</div>
                </div>
              </div>
            ))}
          </div>
        </article>
      </section>

      <section>
        <div className="section-head">
          <h3>Latest analyzed messages</h3>
          <span className="muted">본문과 첨부파일 분석 결과</span>
        </div>
        <MessageList messages={dashboard.messages} />
      </section>
    </AppShell>
  );
}
