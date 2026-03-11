import { notFound, redirect } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { QuarantineButton } from "@/components/quarantine-button";
import { getMessageDetail } from "@/lib/repositories";
import { getViewerEmail } from "@/lib/session";
import { formatDate, formatRiskScore, riskTone, statusTone } from "@/lib/utils";

export default async function MessageDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const email = await getViewerEmail();

  if (!email) {
    redirect("/login");
  }

  const { id } = await params;
  const message = await getMessageDetail(id, email);

  if (!message) {
    notFound();
  }

  return (
    <AppShell
      email={email}
      title={message.subject}
      description="본문, 첨부파일, 위험 근거를 모두 확인하고 앱 내부 격리를 다시 확정할 수 있습니다."
    >
      <section className="grid two-column">
        <article className="panel">
          <div className="section-head">
            <h3>Message overview</h3>
            <span className={riskTone(message.riskLevel)}>{message.riskLevel}</span>
          </div>
          <div className="stack">
            <div className="inline-kv"><strong>From</strong><span>{message.senderEmail}</span></div>
            <div className="inline-kv"><strong>Reply-To</strong><span>{message.replyTo || "없음"}</span></div>
            <div className="inline-kv"><strong>Received</strong><span>{formatDate(message.receivedAt)}</span></div>
            <div className="inline-kv"><strong>Risk score</strong><span>{formatRiskScore(message.riskScore)}</span></div>
            <div className="inline-kv"><strong>Disposition</strong><span className={statusTone(message.disposition)}>{message.disposition}</span></div>
          </div>
          <p className="summary-box">{message.analysisSummary}</p>
          <div className="button-row">
            <QuarantineButton messageId={message.id} />
          </div>
        </article>

        <article className="panel">
          <div className="section-head">
            <h3>Body preview</h3>
            <span className="muted">원문 텍스트 기준</span>
          </div>
          <pre className="message-body">{message.bodyText || "(본문 없음)"}</pre>
        </article>
      </section>

      <section className="grid two-column">
        <article className="panel">
          <div className="section-head">
            <h3>Attachments</h3>
            <span className="muted">PDF, DOCX, XLSX 우선 지원</span>
          </div>
          <div className="stack">
            {message.attachments.map((attachment) => (
              <div key={attachment.id} className="attachment-card">
                <div className="account-row">
                  <div>
                    <strong>{attachment.filename}</strong>
                    <div className="table-sub">{attachment.mimeType}</div>
                  </div>
                  <span className={statusTone(attachment.extractionStatus === "SUCCEEDED" ? "VALID" : attachment.extractionStatus === "FAILED" ? "ERROR" : "PENDING")}>
                    {attachment.extractionStatus}
                  </span>
                </div>
                <p className="table-sub">{attachment.extractionError || attachment.extractedText || "추출된 텍스트가 없습니다."}</p>
              </div>
            ))}
          </div>
        </article>

        <article className="panel">
          <div className="section-head">
            <h3>Risk findings</h3>
            <span className="muted">규칙 기반 분석 근거</span>
          </div>
          <div className="stack">
            {message.findings.map((finding) => (
              <div key={finding.id} className="finding-card">
                <div className="account-row">
                  <strong>{finding.title}</strong>
                  <span className={statusTone(finding.severity)}>{finding.severity}</span>
                </div>
                <p className="table-sub">{finding.detail}</p>
              </div>
            ))}
          </div>
        </article>
      </section>
    </AppShell>
  );
}
