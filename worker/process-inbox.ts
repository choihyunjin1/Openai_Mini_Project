import { demoSyncCandidates } from "@/lib/demo-sync";
import { isDemoMode } from "@/lib/env";
import { syncImapMessages } from "@/lib/mail/imap";
import {
  completeSyncJob,
  getAccountById,
  getEncryptedSecret,
  listPendingSyncJobs,
  markJobFailed,
  markJobRunning
} from "@/lib/repositories";

async function main() {
  const jobs = await listPendingSyncJobs();

  if (jobs.length === 0) {
    console.log("No queued sync jobs.");
    return;
  }

  for (const job of jobs) {
    const account = await getAccountById(job.mailAccountId);

    if (!account) {
      continue;
    }

    await markJobRunning(job.id);

    try {
      if (isDemoMode) {
        await completeSyncJob(job.id, account.id, demoSyncCandidates());
        console.log(`Processed demo sync job ${job.id}`);
        continue;
      }

      const encryptedSecret = await getEncryptedSecret(account.id);
      if (!encryptedSecret) {
        throw new Error("Missing encrypted secret");
      }

      if (account.protocol !== "IMAP") {
        throw new Error("POP3 sync is not enabled in the MVP build");
      }

      const messages = await syncImapMessages(account, encryptedSecret);
      await completeSyncJob(job.id, account.id, messages);
      console.log(`Processed sync job ${job.id} with ${messages.length} messages`);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown sync failure";
      await markJobFailed(job.id, account.id, message);
      console.error(`Sync job ${job.id} failed: ${message}`);
    }
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
