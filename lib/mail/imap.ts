import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { ImapFlow } from "imapflow";
import { simpleParser } from "mailparser";
import { extractAttachmentText } from "@/lib/analysis/extract";
import { decryptSecret } from "@/lib/security";
import type { MailAccountRecord, SyncMessageCandidate } from "@/lib/types";

function attachmentsDir() {
  return path.join(process.cwd(), "storage", "attachments");
}

export async function validateImapConnection(account: MailAccountRecord, encryptedSecret: string) {
  const client = new ImapFlow({
    host: account.host,
    port: account.port,
    secure: account.useTls,
    auth: {
      user: account.username,
      pass: decryptSecret(encryptedSecret)
    }
  });

  try {
    await client.connect();
    await client.mailboxOpen("INBOX");
  } finally {
    await client.logout().catch(() => undefined);
  }
}

export async function syncImapMessages(account: MailAccountRecord, encryptedSecret: string) {
  const client = new ImapFlow({
    host: account.host,
    port: account.port,
    secure: account.useTls,
    auth: {
      user: account.username,
      pass: decryptSecret(encryptedSecret)
    }
  });

  const messages: SyncMessageCandidate[] = [];
  await mkdir(attachmentsDir(), { recursive: true });

  try {
    await client.connect();
    const lock = await client.getMailboxLock("INBOX");

    try {
      const status = await client.status("INBOX", { messages: true });
      const totalMessages = status.messages ?? 0;
      const start = Math.max(1, totalMessages - 9);

      for await (const item of client.fetch(`${start}:*`, { uid: true, source: true })) {
        if (!item.source) {
          continue;
        }

        const parsed = await simpleParser(item.source);
        const attachments: SyncMessageCandidate["attachments"] = [];

        for (const attachment of parsed.attachments) {
          const filename = attachment.filename || `attachment-${item.uid}`;
          const safeFilename = `${account.id}-${item.uid}-${filename.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
          const storagePath = path.join(attachmentsDir(), safeFilename);
          await writeFile(storagePath, attachment.content);

          attachments.push(
            await extractAttachmentText(
              filename,
              attachment.contentType || "application/octet-stream",
              attachment.content,
              storagePath
            )
          );
        }

        messages.push({
          providerMessageId: `${account.email}:${item.uid}`,
          senderEmail: parsed.from?.value[0]?.address ?? "unknown@example.com",
          senderName: parsed.from?.value[0]?.name ?? null,
          replyTo: parsed.replyTo?.value[0]?.address ?? null,
          subject: parsed.subject ?? "(제목 없음)",
          preview: (parsed.text || "").slice(0, 160).trim(),
          bodyText: parsed.text ?? "",
          htmlText: typeof parsed.html === "string" ? parsed.html : null,
          rawHeaders: Object.fromEntries(parsed.headers),
          receivedAt: parsed.date ?? new Date(),
          attachments
        });
      }
    } finally {
      lock.release();
    }
  } finally {
    await client.logout().catch(() => undefined);
  }

  return messages;
}
