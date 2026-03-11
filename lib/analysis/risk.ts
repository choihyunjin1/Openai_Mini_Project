import type { ExtractedAttachment, FindingCandidate, MessageAnalysis } from "@/lib/types";
import { previewText, senderDomain } from "@/lib/utils";

const phishingTerms = [
  "verify your password",
  "confirm your password",
  "계정 정지",
  "비밀번호",
  "로그인 정보",
  "송금",
  "긴급",
  "enable content",
  "enable editing",
  "macro",
  "urgent action"
];

const impersonationTerms = ["paypal", "naver", "google", "microsoft", "bank", "금융", "국세청"];
const suspiciousUrlPattern = /(https?:\/\/[^\s]+)/gi;

function pushFinding(
  findings: FindingCandidate[],
  finding: FindingCandidate,
  total: { value: number }
) {
  findings.push(finding);
  total.value += finding.score;
}

export function analyzeMessageRisk(input: {
  senderEmail: string;
  subject: string;
  bodyText: string;
  attachments: ExtractedAttachment[];
}): MessageAnalysis {
  const findings: FindingCandidate[] = [];
  const total = { value: 0 };
  const senderHost = senderDomain(input.senderEmail);
  const combinedText = [input.subject, input.bodyText, ...input.attachments.map((item) => item.extractedText ?? "")]
    .join(" ")
    .toLowerCase();

  for (const term of phishingTerms) {
    if (combinedText.includes(term)) {
      pushFinding(
        findings,
        {
          source: "message",
          severity: term === "macro" || term === "enable content" ? "HIGH" : "MEDIUM",
          title: "Phishing language detected",
          detail: `의심 표현 "${term}" 이(가) 본문 또는 첨부파일에 포함되어 있습니다.`,
          score: term === "macro" || term === "enable content" ? 0.21 : 0.14
        },
        total
      );
    }
  }

  const urls = combinedText.match(suspiciousUrlPattern) ?? [];
  if (urls.length > 0) {
    const suspicious = urls.filter((url) => impersonationTerms.some((term) => url.includes(term.replace(" ", ""))));

    pushFinding(
      findings,
      {
        source: "message",
        severity: suspicious.length > 0 ? "HIGH" : "MEDIUM",
        title: suspicious.length > 0 ? "Lookalike login URL" : "External URL present",
        detail:
          suspicious.length > 0
            ? `브랜드 사칭 가능성이 있는 URL ${previewText(suspicious[0], 80)} 이(가) 감지되었습니다.`
            : "본문 또는 첨부파일에 외부 URL이 포함되어 있습니다.",
        score: suspicious.length > 0 ? 0.28 : 0.1
      },
      total
    );
  }

  for (const attachment of input.attachments) {
    if (attachment.extractionStatus === "FAILED") {
      pushFinding(
        findings,
        {
          source: "attachment",
          severity: "MEDIUM",
          title: "Attachment extraction failed",
          detail: `${attachment.filename} 내용을 읽지 못해 수동 검토가 필요합니다.`,
          score: 0.13,
          attachmentFilename: attachment.filename
        },
        total
      );
    }

    if (attachment.extractionStatus === "UNSUPPORTED") {
      pushFinding(
        findings,
        {
          source: "attachment",
          severity: "LOW",
          title: "Unsupported attachment format",
          detail: `${attachment.filename} 형식은 MVP에서 직접 분석하지 않습니다.`,
          score: 0.04,
          attachmentFilename: attachment.filename
        },
        total
      );
    }

    const text = (attachment.extractedText ?? "").toLowerCase();
    if (text.includes("password") || text.includes("비밀번호")) {
      pushFinding(
        findings,
        {
          source: "attachment",
          severity: "HIGH",
          title: "Credential request in attachment",
          detail: `${attachment.filename} 안에서 자격 증명 입력 유도 문구가 발견되었습니다.`,
          score: 0.26,
          attachmentFilename: attachment.filename
        },
        total
      );
    }

    if (text.includes("enable editing") || text.includes("enable content")) {
      pushFinding(
        findings,
        {
          source: "attachment",
          severity: "HIGH",
          title: "Macro enable lure",
          detail: `${attachment.filename} 안에서 Office 편집/콘텐츠 활성화 유도 문구가 발견되었습니다.`,
          score: 0.24,
          attachmentFilename: attachment.filename
        },
        total
      );
    }
  }

  if (senderHost.includes("secure") || senderHost.includes("support")) {
    const brandedSpoof = impersonationTerms.some((term) => input.subject.toLowerCase().includes(term));
    if (brandedSpoof) {
      pushFinding(
        findings,
        {
          source: "message",
          severity: "MEDIUM",
          title: "Sender/domain mismatch hint",
          detail: "발신 도메인이 브랜드/서비스 명칭과 어색하게 조합되어 있습니다.",
          score: 0.11
        },
        total
      );
    }
  }

  const riskScore = Math.min(0.99, Number(total.value.toFixed(2)));
  const riskLevel = riskScore >= 0.75 ? "PHISHING" : riskScore >= 0.28 ? "SUSPICIOUS" : "SAFE";
  const disposition = riskLevel === "PHISHING" ? "QUARANTINED" : riskLevel === "SUSPICIOUS" ? "REVIEW" : "INBOX";

  return {
    riskLevel,
    riskScore,
    disposition,
    analysisSummary:
      riskLevel === "PHISHING"
        ? "첨부파일 또는 본문에서 다수의 피싱 징후가 발견되어 자동 격리했습니다."
        : riskLevel === "SUSPICIOUS"
          ? "일부 위험 신호가 감지되어 수동 검토 대상으로 분류했습니다."
          : "본문과 첨부파일에서 뚜렷한 피싱 신호가 발견되지 않았습니다.",
    findings
  };
}
