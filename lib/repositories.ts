import { JobStatus, Prisma } from "@prisma/client";
import { analyzeMessageRisk } from "@/lib/analysis/risk";
import { prisma } from "@/lib/db";
import { getDemoStore } from "@/lib/demo-store";
import { isDemoMode } from "@/lib/env";
import { encryptSecret } from "@/lib/security";
import type {
  DashboardSnapshot,
  MailAccountInput,
  MailAccountRecord,
  MessageRecord,
  SyncJobRecord,
  SyncMessageCandidate
} from "@/lib/types";
import { senderDomain } from "@/lib/utils";

function serializeAccount(account: {
  id: string;
  ownerEmail: string;
  provider: string;
  protocol: string;
  label: string;
  email: string;
  host: string;
  port: number;
  username: string;
  useTls: boolean;
  syncStatus: string;
  syncError: string | null;
  lastValidatedAt: Date | null;
  lastSyncedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}): MailAccountRecord {
  return {
    ...account,
    provider: account.provider as MailAccountRecord["provider"],
    protocol: account.protocol as MailAccountRecord["protocol"],
    syncStatus: account.syncStatus as MailAccountRecord["syncStatus"],
    syncError: account.syncError,
    lastValidatedAt: account.lastValidatedAt?.toISOString() ?? null,
    lastSyncedAt: account.lastSyncedAt?.toISOString() ?? null,
    createdAt: account.createdAt.toISOString(),
    updatedAt: account.updatedAt.toISOString()
  };
}

function serializeJob(job: {
  id: string;
  mailAccountId: string;
  requestedBy: string;
  status: string;
  mode: string;
  error: string | null;
  messagesCreated: number;
  findingsCreated: number;
  requestedAt: Date;
  startedAt: Date | null;
  completedAt: Date | null;
  updatedAt: Date;
}): SyncJobRecord {
  return {
    ...job,
    status: job.status as SyncJobRecord["status"],
    error: job.error,
    requestedAt: job.requestedAt.toISOString(),
    startedAt: job.startedAt?.toISOString() ?? null,
    completedAt: job.completedAt?.toISOString() ?? null,
    updatedAt: job.updatedAt.toISOString()
  };
}

function serializeMessage(message: Prisma.MessageGetPayload<{
  include: { attachments: true; findings: true };
}>): MessageRecord {
  return {
    id: message.id,
    mailAccountId: message.mailAccountId,
    syncJobId: message.syncJobId,
    providerMessageId: message.providerMessageId,
    senderEmail: message.senderEmail,
    senderName: message.senderName,
    senderDomain: message.senderDomain,
    replyTo: message.replyTo,
    subject: message.subject,
    preview: message.preview,
    bodyText: message.bodyText,
    htmlText: message.htmlText,
    rawHeaders: message.rawHeaders as Record<string, unknown>,
    receivedAt: message.receivedAt.toISOString(),
    riskLevel: message.riskLevel,
    riskScore: message.riskScore,
    disposition: message.disposition,
    analysisSummary: message.analysisSummary,
    createdAt: message.createdAt.toISOString(),
    updatedAt: message.updatedAt.toISOString(),
    attachments: message.attachments.map((attachment) => ({
      ...attachment,
      createdAt: attachment.createdAt.toISOString(),
      updatedAt: attachment.updatedAt.toISOString()
    })),
    findings: message.findings.map((finding) => ({
      ...finding,
      createdAt: finding.createdAt.toISOString()
    }))
  };
}

function hydrateDemoMessage(message: MessageRecord): MessageRecord {
  const store = getDemoStore();

  return {
    ...message,
    attachments: store.attachments.filter((attachment) => attachment.messageId === message.id),
    findings: store.findings.filter((finding) => finding.messageId === message.id)
  };
}

export async function listAccounts(ownerEmail: string) {
  if (isDemoMode) {
    return getDemoStore().accounts.filter(
      (account) => account.ownerEmail === ownerEmail || ownerEmail === "demo@local.test"
    );
  }

  const records = await prisma.mailAccount.findMany({
    where: { ownerEmail },
    orderBy: { createdAt: "desc" }
  });

  return records.map(serializeAccount);
}

export async function createAccount(ownerEmail: string, input: MailAccountInput) {
  if (isDemoMode) {
    const store = getDemoStore();
    const now = new Date().toISOString();
    const account: MailAccountRecord = {
      id: `acct_${Date.now()}`,
      ownerEmail,
      provider: input.provider,
      protocol: input.protocol,
      label: input.label,
      email: input.email.toLowerCase(),
      host: input.host,
      port: input.port,
      username: input.username,
      useTls: input.useTls,
      syncStatus: "PENDING",
      syncError: null,
      lastValidatedAt: null,
      lastSyncedAt: null,
      createdAt: now,
      updatedAt: now
    };

    store.accounts.unshift(account);
    return account;
  }

  const created = await prisma.mailAccount.create({
    data: {
      ownerEmail,
      provider: input.provider,
      protocol: input.protocol,
      label: input.label,
      email: input.email.toLowerCase(),
      host: input.host,
      port: input.port,
      username: input.username,
      encryptedSecret: encryptSecret(input.password),
      useTls: input.useTls
    }
  });

  return serializeAccount(created);
}

export async function getEncryptedSecret(accountId: string) {
  if (isDemoMode) {
    return null;
  }

  const account = await prisma.mailAccount.findUnique({
    where: { id: accountId },
    select: { encryptedSecret: true }
  });

  return account?.encryptedSecret ?? null;
}

export async function getAccountById(accountId: string, ownerEmail?: string) {
  if (isDemoMode) {
    return (
      getDemoStore().accounts.find((account) => account.id === accountId && (!ownerEmail || account.ownerEmail === ownerEmail)) ??
      null
    );
  }

  const account = await prisma.mailAccount.findUnique({
    where: { id: accountId }
  });

  if (!account || (ownerEmail && account.ownerEmail !== ownerEmail)) {
    return null;
  }

  return serializeAccount(account);
}

export async function updateAccountValidation(
  accountId: string,
  result: { status: MailAccountRecord["syncStatus"]; error: string | null }
) {
  if (isDemoMode) {
    const account = getDemoStore().accounts.find((item) => item.id === accountId);

    if (account) {
      account.syncStatus = result.status;
      account.syncError = result.error;
      account.lastValidatedAt = new Date().toISOString();
      account.updatedAt = new Date().toISOString();
    }

    return;
  }

  await prisma.mailAccount.update({
    where: { id: accountId },
    data: {
      syncStatus: result.status,
      syncError: result.error,
      lastValidatedAt: new Date()
    }
  });
}

export async function queueSyncJob(mailAccountId: string, requestedBy: string) {
  if (isDemoMode) {
    const store = getDemoStore();
    const now = new Date().toISOString();
    const job: SyncJobRecord = {
      id: `job_${Date.now()}`,
      mailAccountId,
      requestedBy,
      status: "QUEUED",
      mode: "MANUAL",
      error: null,
      messagesCreated: 0,
      findingsCreated: 0,
      requestedAt: now,
      startedAt: null,
      completedAt: null,
      updatedAt: now
    };

    store.jobs.unshift(job);
    const account = store.accounts.find((item) => item.id === mailAccountId);
    if (account) {
      account.syncStatus = "SYNCING";
      account.updatedAt = now;
    }

    return job;
  }

  const job = await prisma.syncJob.create({
    data: {
      mailAccountId,
      requestedBy
    }
  });

  await prisma.mailAccount.update({
    where: { id: mailAccountId },
    data: { syncStatus: "SYNCING", syncError: null }
  });

  return serializeJob(job);
}

export async function listPendingSyncJobs() {
  if (isDemoMode) {
    return getDemoStore().jobs.filter((job) => job.status === "QUEUED");
  }

  const jobs = await prisma.syncJob.findMany({
    where: { status: JobStatus.QUEUED },
    orderBy: { requestedAt: "asc" }
  });

  return jobs.map(serializeJob);
}

export async function markJobRunning(jobId: string) {
  if (isDemoMode) {
    const job = getDemoStore().jobs.find((item) => item.id === jobId);
    if (job) {
      job.status = "RUNNING";
      job.startedAt = new Date().toISOString();
      job.updatedAt = new Date().toISOString();
    }
    return;
  }

  await prisma.syncJob.update({
    where: { id: jobId },
    data: {
      status: "RUNNING",
      startedAt: new Date()
    }
  });
}

export async function markJobFailed(jobId: string, accountId: string, error: string) {
  if (isDemoMode) {
    const store = getDemoStore();
    const job = store.jobs.find((item) => item.id === jobId);
    if (job) {
      job.status = "FAILED";
      job.error = error;
      job.completedAt = new Date().toISOString();
      job.updatedAt = new Date().toISOString();
    }
    const account = store.accounts.find((item) => item.id === accountId);
    if (account) {
      account.syncStatus = "ERROR";
      account.syncError = error;
      account.updatedAt = new Date().toISOString();
    }
    return;
  }

  await prisma.$transaction([
    prisma.syncJob.update({
      where: { id: jobId },
      data: {
        status: "FAILED",
        error,
        completedAt: new Date()
      }
    }),
    prisma.mailAccount.update({
      where: { id: accountId },
      data: {
        syncStatus: "ERROR",
        syncError: error
      }
    })
  ]);
}

export async function completeSyncJob(
  jobId: string,
  accountId: string,
  messages: SyncMessageCandidate[]
) {
  if (isDemoMode) {
    const store = getDemoStore();
    const now = new Date().toISOString();
    let findingsCreated = 0;
    let messagesCreated = 0;

    for (const candidate of messages) {
      const existing = store.messages.find(
        (message) => message.mailAccountId === accountId && message.providerMessageId === candidate.providerMessageId
      );

      if (existing) {
        continue;
      }

      const analysis = analyzeMessageRisk(candidate);
      const messageId = `msg_${Date.now()}_${Math.random().toString(16).slice(2, 8)}`;
      const attachments = candidate.attachments.map((attachment) => ({
        id: `att_${Date.now()}_${Math.random().toString(16).slice(2, 8)}`,
        messageId,
        ...attachment,
        createdAt: now,
        updatedAt: now
      }));

      const findings = analysis.findings.map((finding) => {
        const attachment = finding.attachmentFilename
          ? attachments.find((item) => item.filename === finding.attachmentFilename)
          : null;

        return {
          id: `finding_${Date.now()}_${Math.random().toString(16).slice(2, 8)}`,
          messageId,
          attachmentId: attachment?.id ?? null,
          source: finding.source,
          severity: finding.severity,
          title: finding.title,
          detail: finding.detail,
          score: finding.score,
          createdAt: now
        };
      });

      findingsCreated += findings.length;
      messagesCreated += 1;
      store.attachments.unshift(...attachments);
      store.findings.unshift(...findings);
      store.messages.unshift({
        id: messageId,
        mailAccountId: accountId,
        syncJobId: jobId,
        providerMessageId: candidate.providerMessageId,
        senderEmail: candidate.senderEmail,
        senderName: candidate.senderName,
        senderDomain: senderDomain(candidate.senderEmail),
        replyTo: candidate.replyTo,
        subject: candidate.subject,
        preview: candidate.preview,
        bodyText: candidate.bodyText,
        htmlText: candidate.htmlText,
        rawHeaders: candidate.rawHeaders,
        receivedAt: candidate.receivedAt.toISOString(),
        riskLevel: analysis.riskLevel,
        riskScore: analysis.riskScore,
        disposition: analysis.disposition,
        analysisSummary: analysis.analysisSummary,
        createdAt: now,
        updatedAt: now,
        attachments: [],
        findings: []
      });
    }

    const job = store.jobs.find((item) => item.id === jobId);
    if (job) {
      job.status = "SUCCEEDED";
      job.messagesCreated = messagesCreated;
      job.findingsCreated = findingsCreated;
      job.completedAt = now;
      job.updatedAt = now;
    }
    const account = store.accounts.find((item) => item.id === accountId);
    if (account) {
      account.syncStatus = "VALID";
      account.syncError = null;
      account.lastSyncedAt = now;
      account.updatedAt = now;
    }
    return;
  }

  let findingsCreated = 0;
  let messagesCreated = 0;

  for (const candidate of messages) {
    const analysis = analyzeMessageRisk(candidate);

    try {
      const created = await prisma.message.create({
        data: {
          mailAccountId: accountId,
          syncJobId: jobId,
          providerMessageId: candidate.providerMessageId,
          senderEmail: candidate.senderEmail,
          senderName: candidate.senderName,
          senderDomain: senderDomain(candidate.senderEmail),
          replyTo: candidate.replyTo,
          subject: candidate.subject,
          preview: candidate.preview,
          bodyText: candidate.bodyText,
          htmlText: candidate.htmlText,
          rawHeaders: candidate.rawHeaders as Prisma.InputJsonValue,
          receivedAt: candidate.receivedAt,
          riskLevel: analysis.riskLevel,
          riskScore: analysis.riskScore,
          disposition: analysis.disposition,
          analysisSummary: analysis.analysisSummary,
          attachments: {
            create: candidate.attachments.map((attachment) => ({
              filename: attachment.filename,
              mimeType: attachment.mimeType,
              extension: attachment.extension,
              sizeBytes: attachment.sizeBytes,
              storagePath: attachment.storagePath,
              extractedText: attachment.extractedText,
              extractionStatus: attachment.extractionStatus,
              extractionError: attachment.extractionError
            }))
          }
        },
        include: {
          attachments: true
        }
      });

      messagesCreated += 1;

      if (analysis.findings.length > 0) {
        await prisma.riskFinding.createMany({
          data: analysis.findings.map((finding) => ({
            messageId: created.id,
            attachmentId:
              finding.attachmentFilename
                ? created.attachments.find((attachment) => attachment.filename === finding.attachmentFilename)?.id ?? null
                : null,
            source: finding.source,
            severity: finding.severity,
            title: finding.title,
            detail: finding.detail,
            score: finding.score
          }))
        });
        findingsCreated += analysis.findings.length;
      }
    } catch (error) {
      if (!(error instanceof Prisma.PrismaClientKnownRequestError) || error.code !== "P2002") {
        throw error;
      }
    }
  }

  await prisma.$transaction([
    prisma.syncJob.update({
      where: { id: jobId },
      data: {
        status: "SUCCEEDED",
        messagesCreated,
        findingsCreated,
        completedAt: new Date()
      }
    }),
    prisma.mailAccount.update({
      where: { id: accountId },
      data: {
        syncStatus: "VALID",
        syncError: null,
        lastSyncedAt: new Date()
      }
    })
  ]);
}

export async function listMessages(ownerEmail: string, filters?: { disposition?: string; riskLevel?: string }) {
  if (isDemoMode) {
    const store = getDemoStore();
    const accountIds = store.accounts
      .filter((account) => account.ownerEmail === ownerEmail || ownerEmail === "demo@local.test")
      .map((account) => account.id);

    return store.messages
      .filter((message) => accountIds.includes(message.mailAccountId))
      .filter((message) => (filters?.disposition ? message.disposition === filters.disposition : true))
      .filter((message) => (filters?.riskLevel ? message.riskLevel === filters.riskLevel : true))
      .map(hydrateDemoMessage)
      .sort((left, right) => right.receivedAt.localeCompare(left.receivedAt));
  }

  const where: Prisma.MessageWhereInput = {
    mailAccount: {
      ownerEmail
    }
  };

  if (filters?.disposition) {
    where.disposition = filters.disposition as Prisma.MessageWhereInput["disposition"];
  }

  if (filters?.riskLevel) {
    where.riskLevel = filters.riskLevel as Prisma.MessageWhereInput["riskLevel"];
  }

  const records = await prisma.message.findMany({
    where,
    include: {
      attachments: true,
      findings: true
    },
    orderBy: { receivedAt: "desc" }
  });

  return records.map(serializeMessage);
}

export async function getMessageDetail(id: string, ownerEmail: string) {
  if (isDemoMode) {
    const message = getDemoStore().messages.find((item) => item.id === id);
    const account = message ? getDemoStore().accounts.find((item) => item.id === message.mailAccountId) : null;

    if (!message || !account || (account.ownerEmail !== ownerEmail && ownerEmail !== "demo@local.test")) {
      return null;
    }

    return hydrateDemoMessage(message);
  }

  const record = await prisma.message.findUnique({
    where: { id },
    include: {
      attachments: true,
      findings: true,
      mailAccount: true
    }
  });

  if (!record || record.mailAccount.ownerEmail !== ownerEmail) {
    return null;
  }

  return serializeMessage(record);
}

export async function quarantineMessage(id: string, ownerEmail: string) {
  if (isDemoMode) {
    const message = getDemoStore().messages.find((item) => item.id === id);
    const account = message ? getDemoStore().accounts.find((item) => item.id === message.mailAccountId) : null;

    if (!message || !account || (account.ownerEmail !== ownerEmail && ownerEmail !== "demo@local.test")) {
      return null;
    }

    message.disposition = "QUARANTINED";
    message.updatedAt = new Date().toISOString();
    return hydrateDemoMessage(message);
  }

  const record = await prisma.message.update({
    where: { id },
    data: {
      disposition: "QUARANTINED"
    },
    include: {
      attachments: true,
      findings: true,
      mailAccount: true
    }
  });

  if (record.mailAccount.ownerEmail !== ownerEmail) {
    return null;
  }

  return serializeMessage(record);
}

export async function listJobs(ownerEmail: string) {
  if (isDemoMode) {
    const store = getDemoStore();
    const accountIds = store.accounts
      .filter((account) => account.ownerEmail === ownerEmail || ownerEmail === "demo@local.test")
      .map((account) => account.id);

    return store.jobs
      .filter((job) => accountIds.includes(job.mailAccountId))
      .sort((left, right) => right.requestedAt.localeCompare(left.requestedAt));
  }

  const jobs = await prisma.syncJob.findMany({
    where: {
      mailAccount: {
        ownerEmail
      }
    },
    orderBy: { requestedAt: "desc" }
  });

  return jobs.map(serializeJob);
}

export async function getDashboard(ownerEmail: string): Promise<DashboardSnapshot> {
  const [accounts, messages, jobs] = await Promise.all([
    listAccounts(ownerEmail),
    listMessages(ownerEmail),
    listJobs(ownerEmail)
  ]);

  return {
    totals: {
      accounts: accounts.length,
      queuedJobs: jobs.filter((job) => job.status === "QUEUED" || job.status === "RUNNING").length,
      quarantined: messages.filter((message) => message.disposition === "QUARANTINED").length,
      suspicious: messages.filter((message) => message.riskLevel !== "SAFE").length
    },
    accounts,
    messages: messages.slice(0, 8),
    jobs: jobs.slice(0, 5)
  };
}
