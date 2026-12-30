import { getBindings } from "./cloudflare";
import type { FeedPost, OwnProfile } from "./types";

function getAppUrl(): string {
  const url = process.env.APP_URL?.trim();
  if (url) return url.replace(/\/+$/, "");
  if (process.env.NODE_ENV === "production") {
    throw new Error("APP_URL must be configured in production.");
  }
  return "http://localhost:3000";
}

function getEmailFrom(): string {
  const from = process.env.EMAIL_FROM?.trim();
  if (from) return from;
  if (process.env.NODE_ENV === "production") {
    throw new Error("EMAIL_FROM must be configured in production.");
  }
  return "Burnham Club <board@localhost>";
}

/** Cloudflare Email Sending requires either a plain email string or { name, email } with both present. */
function formatCloudflareFrom(raw: string): string | { email: string; name: string } {
  const match = raw.match(/^\s*([^<]+?)\s*<([^>]+)>\s*$/);
  if (match && match[1].trim() && match[2].trim()) {
    return { name: match[1].trim(), email: match[2].trim() };
  }
  return raw.trim();
}

type DeliveryMode = "cloudflare" | "resend" | "dev";

async function sendEmail(params: {
  to: string;
  subject: string;
  text: string;
  replyTo?: string;
}): Promise<DeliveryMode> {
  const fromRaw = getEmailFrom();
  const { SEND_EMAIL } = getBindings();

  // 1. Native Cloudflare Email Sending binding
  if (SEND_EMAIL && typeof SEND_EMAIL.send === "function") {
    await SEND_EMAIL.send({
      from: formatCloudflareFrom(fromRaw),
      to: params.to,
      replyTo: params.replyTo,
      subject: params.subject,
      text: params.text,
    });
    return "cloudflare";
  }

  // 2. Resend REST API
  const resendKey = process.env.RESEND_API_KEY?.trim();
  if (resendKey) {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromRaw,
        to: [params.to],
        reply_to: params.replyTo,
        subject: params.subject,
        text: params.text,
      }),
    });
    if (!res.ok) {
      throw new Error(`Email delivery failed (${res.status}).`);
    }
    return "resend";
  }

  // 3. Fail closed in production — never fall back to dev mode
  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "No outbound email provider configured (set SEND_EMAIL binding or RESEND_API_KEY)."
    );
  }

  console.log(
    `[DEV Email]\nTo: ${params.to}\nSubject: ${params.subject}\n\n${params.text}`
  );
  return "dev";
}

export async function sendPasswordResetEmail(
  email: string,
  token: string
): Promise<{ mode: DeliveryMode; devResetUrl?: string }> {
  const resetUrl = `${getAppUrl()}/reset-password?token=${encodeURIComponent(token)}`;
  const mode = await sendEmail({
    to: email,
    subject: "Reset your Burnham Club password",
    text: [
      "Open the link below to set a new password (expires in 20 minutes):",
      "",
      resetUrl,
      "",
      "If you did not request this, you can ignore this email.",
    ].join("\n"),
  });

  return {
    mode,
    devResetUrl:
      mode === "dev" && process.env.NODE_ENV !== "production"
        ? resetUrl
        : undefined,
  };
}

export async function sendReachOutEmail(params: {
  sender: OwnProfile;
  recipientEmail: string;
  post?: Pick<FeedPost, "id" | "title"> | null;
  note: string;
}): Promise<DeliveryMode> {
  const { sender, recipientEmail, post, note } = params;
  const appUrl = getAppUrl();

  const subject = post
    ? `[Burnham Club] ${sender.full_name || sender.handle} re: ${post.title}`
    : `[Burnham Club] Message from ${sender.full_name || sender.handle}`;

  // Respect sender's privacy: private senders only share name, handle, and reply-to email
  const headerLine =
    sender.is_public && sender.company_role
      ? `${sender.full_name || sender.handle} (${sender.handle}, ${sender.company_role}):`
      : `${sender.full_name || sender.handle} (${sender.handle}):`;

  const lines = [
    headerLine,
    "",
    note,
    "",
    "---",
    post ? `Post: ${appUrl}/post/${post.id}` : "",
    `Profile: ${appUrl}/u/${sender.handle}`,
    sender.is_public && sender.signal_handle
      ? `Signal: ${sender.signal_handle}`
      : "",
    `Email: ${sender.email}`,
  ].filter(Boolean);

  return sendEmail({
    to: recipientEmail,
    replyTo: sender.email,
    subject,
    text: lines.join("\n"),
  });
}
