import Link from "next/link";
import type { MessageRecord } from "@/lib/types";
import { formatDate, formatRiskScore, riskTone, statusTone } from "@/lib/utils";

export function MessageList({ messages }: { messages: MessageRecord[] }) {
  return (
    <div className="panel table-panel">
      <table>
        <thead>
          <tr>
            <th>Message</th>
            <th>Risk</th>
            <th>Disposition</th>
            <th>Received</th>
          </tr>
        </thead>
        <tbody>
          {messages.map((message) => (
            <tr key={message.id}>
              <td>
                <Link href={`/messages/${message.id}`} className="message-link">
                  <strong>{message.subject}</strong>
                </Link>
                <div className="table-sub">
                  {message.senderEmail} · 첨부 {message.attachments.length}건
                </div>
              </td>
              <td>
                <span className={riskTone(message.riskLevel)}>{message.riskLevel}</span>
                <div className="table-sub">{formatRiskScore(message.riskScore)}</div>
              </td>
              <td>
                <span className={statusTone(message.disposition)}>{message.disposition}</span>
              </td>
              <td className="table-sub">{formatDate(message.receivedAt)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
