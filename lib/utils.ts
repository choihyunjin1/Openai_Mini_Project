import clsx from "clsx";
import type { FindingSeverity, MessageDisposition, RiskLevel, SyncStatus } from "@/lib/types";

export function formatDate(value: string | null) {
  if (!value) {
    return "아직 없음";
  }

  return new Intl.DateTimeFormat("ko-KR", {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(new Date(value));
}

export function formatRiskScore(value: number) {
  return `${Math.round(value * 100)}점`;
}

export function cx(...values: Array<string | false | null | undefined>) {
  return clsx(values);
}

export function riskTone(level: RiskLevel) {
  return clsx("badge", {
    "badge-safe": level === "SAFE",
    "badge-review": level === "SUSPICIOUS",
    "badge-danger": level === "PHISHING"
  });
}

export function statusTone(status: SyncStatus | MessageDisposition | FindingSeverity) {
  return clsx("badge", {
    "badge-safe":
      status === "VALID" || status === "INBOX" || status === "LOW",
    "badge-review":
      status === "PENDING" ||
      status === "SYNCING" ||
      status === "REVIEW" ||
      status === "MEDIUM",
    "badge-danger":
      status === "INVALID" ||
      status === "ERROR" ||
      status === "QUARANTINED" ||
      status === "HIGH"
  });
}

export function senderDomain(email: string) {
  return email.split("@")[1]?.toLowerCase() ?? "unknown";
}

export function previewText(value: string, maxLength = 120) {
  return value.length <= maxLength ? value : `${value.slice(0, maxLength).trim()}...`;
}
