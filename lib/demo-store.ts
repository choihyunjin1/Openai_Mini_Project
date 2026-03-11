import { demoAccounts, demoAttachments, demoFindings, demoJobs, demoMessages } from "@/lib/demo-data";
import type {
  AttachmentRecord,
  MailAccountRecord,
  MessageRecord,
  RiskFindingRecord,
  SyncJobRecord
} from "@/lib/types";

type DemoStore = {
  accounts: MailAccountRecord[];
  jobs: SyncJobRecord[];
  messages: MessageRecord[];
  attachments: AttachmentRecord[];
  findings: RiskFindingRecord[];
};

declare global {
  var __mailShieldDemoStore: DemoStore | undefined;
}

function cloneStore(): DemoStore {
  return {
    accounts: structuredClone(demoAccounts),
    jobs: structuredClone(demoJobs),
    messages: structuredClone(demoMessages),
    attachments: structuredClone(demoAttachments),
    findings: structuredClone(demoFindings)
  };
}

export function getDemoStore() {
  global.__mailShieldDemoStore ??= cloneStore();
  return global.__mailShieldDemoStore;
}
