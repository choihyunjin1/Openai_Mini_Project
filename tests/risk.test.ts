import { describe, expect, it } from "vitest";
import { analyzeMessageRisk } from "@/lib/analysis/risk";

describe("analyzeMessageRisk", () => {
  it("quarantines phishing attachments", () => {
    const result = analyzeMessageRisk({
      senderEmail: "alert@paypa1-support.example",
      subject: "긴급 계정 보호 조치 필요",
      bodyText: "계정 정지를 막으려면 첨부파일을 열고 로그인 정보를 확인하세요.",
      attachments: [
        {
          filename: "security-review.pdf",
          mimeType: "application/pdf",
          extension: "pdf",
          sizeBytes: 1024,
          storagePath: null,
          extractedText: "Verify your password at https://paypa1-support.example/login",
          extractionStatus: "SUCCEEDED",
          extractionError: null
        }
      ]
    });

    expect(result.riskLevel).toBe("PHISHING");
    expect(result.disposition).toBe("QUARANTINED");
    expect(result.findings.length).toBeGreaterThan(1);
  });

  it("keeps normal finance updates in inbox", () => {
    const result = analyzeMessageRisk({
      senderEmail: "finance@trusted-partner.co.kr",
      subject: "주간 예산 공유",
      bodyText: "예산 보고서를 첨부합니다.",
      attachments: [
        {
          filename: "finance-summary.xlsx",
          mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
          extension: "xlsx",
          sizeBytes: 1024,
          storagePath: null,
          extractedText: "Budget,Amount\nOperations,320000",
          extractionStatus: "SUCCEEDED",
          extractionError: null
        }
      ]
    });

    expect(result.riskLevel).toBe("SAFE");
    expect(result.disposition).toBe("INBOX");
  });
});
