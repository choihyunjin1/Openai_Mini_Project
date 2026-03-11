export type MailProvider = "GMAIL" | "YAHOO" | "NAVER" | "CUSTOM";
export type MailProtocol = "IMAP" | "POP3";
export type SyncStatus = "PENDING" | "VALID" | "INVALID" | "SYNCING" | "ERROR";
export type JobStatus = "QUEUED" | "RUNNING" | "SUCCEEDED" | "FAILED";
export type MessageDisposition = "INBOX" | "QUARANTINED" | "REVIEW";
export type RiskLevel = "SAFE" | "SUSPICIOUS" | "PHISHING";
export type ExtractionStatus = "PENDING" | "SUCCEEDED" | "FAILED" | "UNSUPPORTED";
export type FindingSeverity = "LOW" | "MEDIUM" | "HIGH";

export type MailAccountInput = {
  label: string;
  provider: MailProvider;
  protocol: MailProtocol;
  email: string;
  username: string;
  password: string;
  host: string;
  port: number;
  useTls: boolean;
};

export type MailAccountRecord = {
  id: string;
  ownerEmail: string;
  provider: MailProvider;
  protocol: MailProtocol;
  label: string;
  email: string;
  host: string;
  port: number;
  username: string;
  useTls: boolean;
  syncStatus: SyncStatus;
  syncError: string | null;
  lastValidatedAt: string | null;
  lastSyncedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type SyncJobRecord = {
  id: string;
  mailAccountId: string;
  requestedBy: string;
  status: JobStatus;
  mode: string;
  error: string | null;
  messagesCreated: number;
  findingsCreated: number;
  requestedAt: string;
  startedAt: string | null;
  completedAt: string | null;
  updatedAt: string;
};

export type AttachmentRecord = {
  id: string;
  messageId: string;
  filename: string;
  mimeType: string;
  extension: string | null;
  sizeBytes: number;
  storagePath: string | null;
  extractedText: string | null;
  extractionStatus: ExtractionStatus;
  extractionError: string | null;
  createdAt: string;
  updatedAt: string;
};

export type RiskFindingRecord = {
  id: string;
  messageId: string;
  attachmentId: string | null;
  source: string;
  severity: FindingSeverity;
  title: string;
  detail: string;
  score: number;
  createdAt: string;
};

export type MessageRecord = {
  id: string;
  mailAccountId: string;
  syncJobId: string | null;
  providerMessageId: string;
  senderEmail: string;
  senderName: string | null;
  senderDomain: string;
  replyTo: string | null;
  subject: string;
  preview: string;
  bodyText: string;
  htmlText: string | null;
  rawHeaders: Record<string, unknown>;
  receivedAt: string;
  riskLevel: RiskLevel;
  riskScore: number;
  disposition: MessageDisposition;
  analysisSummary: string | null;
  createdAt: string;
  updatedAt: string;
  attachments: AttachmentRecord[];
  findings: RiskFindingRecord[];
};

export type DashboardSnapshot = {
  totals: {
    accounts: number;
    queuedJobs: number;
    quarantined: number;
    suspicious: number;
  };
  accounts: MailAccountRecord[];
  messages: MessageRecord[];
  jobs: SyncJobRecord[];
};

export type ExtractedAttachment = {
  filename: string;
  mimeType: string;
  extension: string | null;
  sizeBytes: number;
  storagePath: string | null;
  extractedText: string | null;
  extractionStatus: ExtractionStatus;
  extractionError: string | null;
};

export type FindingCandidate = {
  source: string;
  severity: FindingSeverity;
  title: string;
  detail: string;
  score: number;
  attachmentFilename?: string;
};

export type MessageAnalysis = {
  riskLevel: RiskLevel;
  riskScore: number;
  disposition: MessageDisposition;
  analysisSummary: string;
  findings: FindingCandidate[];
};

export type SyncMessageCandidate = {
  providerMessageId: string;
  senderEmail: string;
  senderName: string | null;
  replyTo: string | null;
  subject: string;
  preview: string;
  bodyText: string;
  htmlText: string | null;
  rawHeaders: Record<string, unknown>;
  receivedAt: Date;
  attachments: ExtractedAttachment[];
};
