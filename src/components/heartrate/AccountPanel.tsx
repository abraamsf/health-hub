"use client";

import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { auth } from "@/lib/firebase";
import { avatarColor, getInitials } from "@/lib/heartrate-utils";

interface AccountPanelProps {
  onBack: () => void;
}

export function AccountPanel({ onBack }: AccountPanelProps) {
  const { user, logout, token } = useAuth();
  const [displayToken, setDisplayToken] = useState(token ?? "");
  const [copied, setCopied] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  if (!user) return null;

  const initials = getInitials(user.name);
  const color = avatarColor(user.name);
  const tokenPreview = displayToken
    ? `${displayToken.slice(0, 56)}…`
    : "Sign out and back in to load token.";

  async function handleCopy() {
    if (!displayToken) return;
    await navigator.clipboard.writeText(displayToken);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  async function handleRefresh() {
    setRefreshing(true);
    try {
      const fresh = await auth.currentUser?.getIdToken(true);
      if (fresh) setDisplayToken(fresh);
    } finally {
      setRefreshing(false);
    }
  }

  return (
    <div className="pb-28 max-w-2xl mx-auto w-full">
      <button
        type="button"
        onClick={onBack}
        className="text-[#0a84ff] text-sm font-medium mb-6 hover:underline"
      >
        ← Back to Summary
      </button>

      <h2 className="text-[28px] font-bold tracking-tight">Account</h2>

      <div className="mt-6 rounded-[14px] bg-[#1c1c1e] p-8 text-center">
        <div
          className="w-20 h-20 rounded-full mx-auto flex items-center justify-center text-2xl font-bold text-white"
          style={{ background: color }}
        >
          {initials}
        </div>
        <h3 className="text-xl font-bold mt-4">{user.name}</h3>
        <p className="text-[#8e8e93] text-sm mt-1">{user.email}</p>
      </div>

      <div className="mt-4 rounded-[14px] bg-[#1c1c1e] p-5">
        <h4 className="text-[11px] font-semibold uppercase tracking-wider text-[#8e8e93] mb-2">
          ESP32 / device token
        </h4>
        <p className="text-xs text-[#636366] mb-3">
          Use this token as the{" "}
          <code className="text-[#c9607a]">Authorization: Bearer &lt;token&gt;</code>{" "}
          header when POSTing JSON to{" "}
          <code className="text-[#c9607a]">/api/heartrate</code>. Expires every
          1 hour — tap Refresh to get a new one.
        </p>
        <p className="text-[11px] break-all font-mono text-[#ebebf5] bg-[#2c2c2e] p-3 rounded-xl max-h-28 overflow-y-auto">
          {tokenPreview}
        </p>
        <div className="flex gap-2 mt-3">
          <button
            type="button"
            onClick={handleCopy}
            disabled={!displayToken}
            className="flex-1 rounded-xl bg-[#2c2c2e] text-white py-2.5 text-sm font-semibold hover:bg-[#3a3a3c] disabled:opacity-40 transition-colors"
          >
            {copied ? "Copied!" : "Copy"}
          </button>
          <button
            type="button"
            onClick={handleRefresh}
            disabled={refreshing}
            className="flex-1 rounded-xl bg-[#2c2c2e] text-white py-2.5 text-sm font-semibold hover:bg-[#3a3a3c] disabled:opacity-40 transition-colors"
          >
            {refreshing ? "Refreshing…" : "Refresh"}
          </button>
        </div>
      </div>

      <button
        type="button"
        onClick={logout}
        className="w-full mt-6 rounded-xl bg-[#c9607a] text-white py-3.5 font-semibold hover:bg-[#d4748a] transition-colors"
      >
        Sign out
      </button>
    </div>
  );
}
