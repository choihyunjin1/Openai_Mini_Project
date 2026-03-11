import type { MailAccountInput, MailProvider } from "@/lib/types";

export const providerPresets: Record<
  MailProvider,
  { label: string; host: string; port: number; protocol: "IMAP" | "POP3"; useTls: boolean }
> = {
  GMAIL: {
    label: "Gmail",
    host: "imap.gmail.com",
    port: 993,
    protocol: "IMAP",
    useTls: true
  },
  YAHOO: {
    label: "Yahoo Mail",
    host: "imap.mail.yahoo.com",
    port: 993,
    protocol: "IMAP",
    useTls: true
  },
  NAVER: {
    label: "Naver Mail",
    host: "imap.naver.com",
    port: 993,
    protocol: "IMAP",
    useTls: true
  },
  CUSTOM: {
    label: "Custom Mailbox",
    host: "",
    port: 993,
    protocol: "IMAP",
    useTls: true
  }
};

export function applyProviderPreset(input: MailAccountInput): MailAccountInput {
  const preset = providerPresets[input.provider];

  if (!preset || input.provider === "CUSTOM") {
    return input;
  }

  return {
    ...input,
    host: input.host || preset.host,
    port: input.port || preset.port,
    protocol: input.protocol || preset.protocol,
    useTls: input.useTls ?? preset.useTls
  };
}
