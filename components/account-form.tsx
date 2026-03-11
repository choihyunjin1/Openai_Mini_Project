"use client";

import { useState } from "react";
import { providerPresets } from "@/lib/providers";

const providers = Object.entries(providerPresets);

export function AccountForm() {
  const [provider, setProvider] = useState<keyof typeof providerPresets>("GMAIL");
  const preset = providerPresets[provider];
  const [message, setMessage] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(formData: FormData) {
    setPending(true);
    setMessage(null);

    const payload = {
      label: formData.get("label"),
      provider: formData.get("provider"),
      protocol: formData.get("protocol"),
      email: formData.get("email"),
      username: formData.get("username"),
      password: formData.get("password"),
      host: formData.get("host"),
      port: Number(formData.get("port")),
      useTls: formData.get("useTls") === "on"
    };

    const response = await fetch("/api/mail-accounts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    const result = await response.json();
    setPending(false);
    setMessage(response.ok ? "계정이 추가되었습니다. 아래 검증 버튼으로 연결을 확인하세요." : result.error);

    if (response.ok) {
      window.location.reload();
    }
  }

  return (
    <form
      className="panel form-card"
      action={(formData) => {
        void onSubmit(formData);
      }}
    >
      <div className="section-head">
        <h3>Connect mailbox</h3>
        <span className="muted">Gmail은 앱 비밀번호 기반 IMAP 연결을 사용합니다.</span>
      </div>
      <div className="form-grid">
        <label className="field">
          <span>Provider</span>
          <select
            name="provider"
            value={provider}
            onChange={(event) => setProvider(event.target.value as keyof typeof providerPresets)}
          >
            {providers.map(([key, item]) => (
              <option key={key} value={key}>
                {item.label}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Label</span>
          <input name="label" defaultValue={`${preset.label} Inbox`} required />
        </label>
        <label className="field">
          <span>Email</span>
          <input name="email" type="email" required />
        </label>
        <label className="field">
          <span>Username</span>
          <input name="username" required />
        </label>
        <label className="field">
          <span>Password or app password</span>
          <input name="password" type="password" required />
        </label>
        <label className="field">
          <span>Protocol</span>
          <select name="protocol" defaultValue={preset.protocol}>
            <option value="IMAP">IMAP</option>
            <option value="POP3">POP3</option>
          </select>
        </label>
        <label className="field">
          <span>Host</span>
          <input name="host" defaultValue={preset.host} required />
        </label>
        <label className="field">
          <span>Port</span>
          <input name="port" type="number" defaultValue={preset.port} required />
        </label>
        <label className="field checkbox-field">
          <input name="useTls" type="checkbox" defaultChecked={preset.useTls} />
          <span>Use TLS</span>
        </label>
      </div>
      <div className="button-row">
        <button className="button button-primary" disabled={pending} type="submit">
          {pending ? "Adding..." : "Add account"}
        </button>
      </div>
      {message ? <p className="form-message">{message}</p> : null}
    </form>
  );
}
