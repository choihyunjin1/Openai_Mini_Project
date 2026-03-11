import type { SyncMessageCandidate } from "@/lib/types";

export function demoSyncCandidates() {
  const now = Date.now();

  return [
    {
      providerMessageId: `demo-phish-${now}`,
      senderEmail: "alert@paypa1-support.example",
      senderName: "Payment Security",
      replyTo: "rapid@outside-mail.example",
      subject: "긴급 계정 보호 조치 필요",
      preview: "첨부된 PDF를 열고 비밀번호를 즉시 확인해 주세요.",
      bodyText:
        "긴급 공지입니다. 계정 정지를 막으려면 첨부파일에 있는 링크로 이동해 로그인 정보를 확인하세요.",
      htmlText: null,
      rawHeaders: {
        from: "alert@paypa1-support.example"
      },
      receivedAt: new Date(now),
      attachments: [
        {
          filename: "security-review.pdf",
          mimeType: "application/pdf",
          extension: "pdf",
          sizeBytes: 24031,
          storagePath: null,
          extractedText:
            "Verify your password now. Visit https://paypa1-support.example/restore to prevent account suspension.",
          extractionStatus: "SUCCEEDED",
          extractionError: null
        }
      ]
    },
    {
      providerMessageId: `demo-safe-${now}`,
      senderEmail: "finance@trusted-partner.co.kr",
      senderName: "Trusted Partner Finance",
      replyTo: null,
      subject: "주간 정산 파일 전달",
      preview: "이번 주 예산 정리본을 첨부합니다.",
      bodyText: "주간 정산 파일을 공유드립니다. 검토 후 회신 부탁드립니다.",
      htmlText: null,
      rawHeaders: {
        from: "finance@trusted-partner.co.kr"
      },
      receivedAt: new Date(now - 1000 * 60 * 30),
      attachments: [
        {
          filename: "finance-summary.xlsx",
          mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
          extension: "xlsx",
          sizeBytes: 16982,
          storagePath: null,
          extractedText: "Team,Amount\nOperations,320000\nFinance,190000",
          extractionStatus: "SUCCEEDED",
          extractionError: null
        }
      ]
    }
  ] satisfies SyncMessageCandidate[];
}
