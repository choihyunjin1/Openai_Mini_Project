import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { demoAccounts, demoAttachments, demoFindings, demoJobs, demoMessages } from "@/lib/demo-data";
import { encryptSecret } from "@/lib/security";

async function main() {
  await prisma.riskFinding.deleteMany();
  await prisma.attachment.deleteMany();
  await prisma.message.deleteMany();
  await prisma.syncJob.deleteMany();
  await prisma.mailAccount.deleteMany();

  for (const account of demoAccounts) {
    await prisma.mailAccount.create({
      data: {
        ownerEmail: account.ownerEmail,
        provider: account.provider,
        protocol: account.protocol,
        label: account.label,
        email: account.email,
        host: account.host,
        port: account.port,
        username: account.username,
        encryptedSecret: encryptSecret("demo-app-password"),
        useTls: account.useTls,
        syncStatus: account.syncStatus,
        syncError: account.syncError,
        lastValidatedAt: account.lastValidatedAt ? new Date(account.lastValidatedAt) : null,
        lastSyncedAt: account.lastSyncedAt ? new Date(account.lastSyncedAt) : null,
        createdAt: new Date(account.createdAt),
        updatedAt: new Date(account.updatedAt)
      }
    });
  }

  for (const job of demoJobs) {
    await prisma.syncJob.create({
      data: {
        id: job.id,
        mailAccountId: job.mailAccountId,
        requestedBy: job.requestedBy,
        status: job.status,
        mode: job.mode,
        error: job.error,
        messagesCreated: job.messagesCreated,
        findingsCreated: job.findingsCreated,
        requestedAt: new Date(job.requestedAt),
        startedAt: job.startedAt ? new Date(job.startedAt) : null,
        completedAt: job.completedAt ? new Date(job.completedAt) : null,
        updatedAt: new Date(job.updatedAt)
      }
    });
  }

  for (const message of demoMessages) {
    await prisma.message.create({
      data: {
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
        rawHeaders: message.rawHeaders as Prisma.InputJsonValue,
        receivedAt: new Date(message.receivedAt),
        riskLevel: message.riskLevel,
        riskScore: message.riskScore,
        disposition: message.disposition,
        analysisSummary: message.analysisSummary,
        createdAt: new Date(message.createdAt),
        updatedAt: new Date(message.updatedAt)
      }
    });
  }

  for (const attachment of demoAttachments) {
    await prisma.attachment.create({
      data: {
        id: attachment.id,
        messageId: attachment.messageId,
        filename: attachment.filename,
        mimeType: attachment.mimeType,
        extension: attachment.extension,
        sizeBytes: attachment.sizeBytes,
        storagePath: attachment.storagePath,
        extractedText: attachment.extractedText,
        extractionStatus: attachment.extractionStatus,
        extractionError: attachment.extractionError,
        createdAt: new Date(attachment.createdAt),
        updatedAt: new Date(attachment.updatedAt)
      }
    });
  }

  for (const finding of demoFindings) {
    await prisma.riskFinding.create({
      data: {
        id: finding.id,
        messageId: finding.messageId,
        attachmentId: finding.attachmentId,
        source: finding.source,
        severity: finding.severity,
        title: finding.title,
        detail: finding.detail,
        score: finding.score,
        createdAt: new Date(finding.createdAt)
      }
    });
  }

  console.log("Seed completed.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
