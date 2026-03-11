import type {
  AttachmentRecord,
  MailAccountRecord,
  MessageRecord,
  RiskFindingRecord,
  SyncJobRecord
} from "@/lib/types";

const now = "2026-03-11T12:00:00.000Z";

export const demoAccounts: MailAccountRecord[] = [
  {
    id: "acct_demo_gmail",
    ownerEmail: "demo@local.test",
    provider: "GMAIL",
    protocol: "IMAP",
    label: "Founder Gmail",
    email: "demo.hackathon@gmail.com",
    host: "imap.gmail.com",
    port: 993,
    username: "demo.hackathon@gmail.com",
    useTls: true,
    syncStatus: "VALID",
    syncError: null,
    lastValidatedAt: "2026-03-11T10:20:00.000Z",
    lastSyncedAt: "2026-03-11T11:30:00.000Z",
    createdAt: now,
    updatedAt: now
  },
  {
    id: "acct_demo_naver",
    ownerEmail: "demo@local.test",
    provider: "NAVER",
    protocol: "IMAP",
    label: "Ops Naver",
    email: "ops-demo@naver.com",
    host: "imap.naver.com",
    port: 993,
    username: "ops-demo@naver.com",
    useTls: true,
    syncStatus: "VALID",
    syncError: null,
    lastValidatedAt: "2026-03-11T10:35:00.000Z",
    lastSyncedAt: "2026-03-11T11:10:00.000Z",
    createdAt: now,
    updatedAt: now
  }
];

export const demoJobs: SyncJobRecord[] = [
  {
    id: "job_demo_1",
    mailAccountId: "acct_demo_gmail",
    requestedBy: "demo@local.test",
    status: "SUCCEEDED",
    mode: "MANUAL",
    error: null,
    messagesCreated: 2,
    findingsCreated: 5,
    requestedAt: "2026-03-11T11:25:00.000Z",
    startedAt: "2026-03-11T11:25:10.000Z",
    completedAt: "2026-03-11T11:25:20.000Z",
    updatedAt: "2026-03-11T11:25:20.000Z"
  }
];

export const demoAttachments: AttachmentRecord[] = [
  {
    id: "att_demo_pdf",
    messageId: "msg_demo_phish",
    filename: "urgent-security-update.pdf",
    mimeType: "application/pdf",
    extension: "pdf",
    sizeBytes: 24031,
    storagePath: null,
    extractedText:
      "Your account will be suspended. Confirm your password at http://paypa1-security.example/login within 30 minutes.",
    extractionStatus: "SUCCEEDED",
    extractionError: null,
    createdAt: now,
    updatedAt: now
  },
  {
    id: "att_demo_sheet",
    messageId: "msg_demo_safe",
    filename: "weekly-budget.xlsx",
    mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    extension: "xlsx",
    sizeBytes: 16982,
    storagePath: null,
    extractedText: "Budget,Amount\nOffice Supplies,420000\nTravel,120000",
    extractionStatus: "SUCCEEDED",
    extractionError: null,
    createdAt: now,
    updatedAt: now
  }
];

export const demoFindings: RiskFindingRecord[] = [
  {
    id: "finding_demo_1",
    messageId: "msg_demo_phish",
    attachmentId: "att_demo_pdf",
    source: "attachment",
    severity: "HIGH",
    title: "Credential harvest language",
    detail: "첨부파일 텍스트에 비밀번호 입력과 계정 정지 경고가 동시에 포함되어 있습니다.",
    score: 0.37,
    createdAt: now
  },
  {
    id: "finding_demo_2",
    messageId: "msg_demo_phish",
    attachmentId: "att_demo_pdf",
    source: "attachment",
    severity: "HIGH",
    title: "Lookalike domain",
    detail: "본문과 첨부파일에서 공식 브랜드와 유사한 도메인이 발견되었습니다.",
    score: 0.31,
    createdAt: now
  },
  {
    id: "finding_demo_3",
    messageId: "msg_demo_safe",
    attachmentId: null,
    source: "message",
    severity: "LOW",
    title: "Routine finance update",
    detail: "업무 문맥과 발신 도메인이 일치해 저위험으로 판단했습니다.",
    score: 0.05,
    createdAt: now
  }
];

export const demoMessages: MessageRecord[] = [
  {
    id: "msg_demo_phish",
    mailAccountId: "acct_demo_gmail",
    syncJobId: "job_demo_1",
    providerMessageId: "gmail-demo-1001",
    senderEmail: "notice@paypa1-security.example",
    senderName: "PayPal Security Desk",
    senderDomain: "paypa1-security.example",
    replyTo: "fraud@fast-mail.example",
    subject: "Immediate action required for your account",
    preview: "첨부 문서를 확인하고 30분 이내에 로그인 정보를 검증하세요.",
    bodyText:
      "We detected suspicious activity. Review the attached document and confirm your credentials immediately.",
    htmlText: null,
    rawHeaders: {
      from: "notice@paypa1-security.example",
      replyTo: "fraud@fast-mail.example"
    },
    receivedAt: "2026-03-11T11:23:00.000Z",
    riskLevel: "PHISHING",
    riskScore: 0.93,
    disposition: "QUARANTINED",
    analysisSummary: "첨부 PDF와 본문 모두 피싱 징후가 강해 자동 격리했습니다.",
    createdAt: now,
    updatedAt: now,
    attachments: [],
    findings: []
  },
  {
    id: "msg_demo_safe",
    mailAccountId: "acct_demo_naver",
    syncJobId: "job_demo_1",
    providerMessageId: "naver-demo-1002",
    senderEmail: "finance@trusted-partner.co.kr",
    senderName: "Trusted Partner Finance",
    senderDomain: "trusted-partner.co.kr",
    replyTo: null,
    subject: "주간 예산 현황 공유",
    preview: "첨부된 XLSX 파일에서 이번 주 예산 변동을 확인해주세요.",
    bodyText: "안녕하세요. 이번 주 예산 현황 파일을 공유드립니다.",
    htmlText: null,
    rawHeaders: {
      from: "finance@trusted-partner.co.kr"
    },
    receivedAt: "2026-03-11T10:58:00.000Z",
    riskLevel: "SAFE",
    riskScore: 0.11,
    disposition: "INBOX",
    analysisSummary: "본문과 첨부파일 모두 정상적인 업무 문맥으로 분석되었습니다.",
    createdAt: now,
    updatedAt: now,
    attachments: [],
    findings: []
  }
];
