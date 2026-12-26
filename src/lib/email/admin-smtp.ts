import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";
import { lookup } from "node:dns/promises";
import ipaddr from "ipaddr.js";
import nodemailer from "nodemailer";

export type SmtpSettings =
  | { mode: "manual"; from: string; host: string; port: number; tls: "starttls" | "implicit"; user: string; password: string }
  | { mode: "google"; from: string; refreshToken: string };

export function publicSettings(settings: SmtpSettings | null) {
  if (!settings) return null;
  if (settings.mode === "google") return { mode: settings.mode, from: settings.from };
  const { mode, from, host, port, tls, user } = settings;
  return { mode, from, host, port, tls, user, hasPassword: !!settings.password };
}

export function seal(value: unknown, purpose: "settings" | "oauth") {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", encryptionKey(), iv);
  cipher.setAAD(Buffer.from(purpose));
  const data = Buffer.concat([cipher.update(JSON.stringify(value), "utf8"), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), data]).toString("base64url");
}

export function unseal<T>(value: string, purpose: "settings" | "oauth"): T {
  const data = Buffer.from(value, "base64url");
  const decipher = createDecipheriv("aes-256-gcm", encryptionKey(), data.subarray(0, 12));
  decipher.setAAD(Buffer.from(purpose));
  decipher.setAuthTag(data.subarray(12, 28));
  return JSON.parse(Buffer.concat([decipher.update(data.subarray(28)), decipher.final()]).toString("utf8")) as T;
}

function encryptionKey() {
  const value = process.env.SMTP_SETTINGS_KEY ?? "";
  if (!/^[a-f0-9]{64}$/i.test(value)) throw new Error("A 32-byte SMTP_SETTINGS_KEY is required.");
  return Buffer.from(value, "hex");
}

const emailAddress = /^[^\s<>(),;:@]+@[^\s<>(),;:@]+\.[^\s<>(),;:@]+$/;

export function manualSettings(input: Record<string, unknown>, previous: SmtpSettings | null): SmtpSettings | null {
  const field = (key: string) => typeof input[key] === "string" ? input[key] : "";
  const host = field("host").trim().toLowerCase();
  const from = field("from").trim();
  const user = field("user").trim();
  const port = Number(field("port"));
  const tls = field("tls");
  const password = field("password") || (
    previous?.mode === "manual" && previous.host === host && previous.port === port && previous.user === user
      ? previous.password : ""
  );
  const validHost = /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)*[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(host);
  if (!validHost || host.length > 253 || !emailAddress.test(from) || from.length > 254 ||
    !Number.isInteger(port) || port < 1 || port > 65535 || (tls !== "implicit" && tls !== "starttls") ||
    user.length > 320 || /[\r\n\0]/.test(user) || password.length > 4096 || Boolean(user) !== Boolean(password)) return null;
  return { mode: "manual", host, from, user, port, tls, password };
}

function googleClient() {
  const client_id = process.env.SMTP_GOOGLE_CLIENT_ID;
  const client_secret = process.env.SMTP_GOOGLE_CLIENT_SECRET;
  if (!client_id || !client_secret) throw new Error("Google SMTP OAuth is not configured.");
  return { client_id, client_secret };
}

const googleScope = "https://mail.google.com/";
export const googleCallback = "/auth/callback/google";

export function startGoogleOAuth(origin: string, admin: string) {
  const { client_id } = googleClient();
  const state = randomBytes(32).toString("base64url");
  const verifier = randomBytes(32).toString("base64url");
  const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  url.search = new URLSearchParams({
    client_id, redirect_uri: origin + googleCallback, response_type: "code", state,
    scope: `openid email ${googleScope}`, access_type: "offline", prompt: "consent select_account",
    code_challenge_method: "S256", code_challenge: createHash("sha256").update(verifier).digest("base64url"),
  }).toString();
  const cookie = seal({ state, admin, verifier, origin, expires: Date.now() + 10 * 60_000 }, "oauth");
  return { url: url.href, cookie };
}

async function googleToken(fields: Record<string, string>) {
  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST", body: new URLSearchParams({ ...googleClient(), ...fields }),
    signal: AbortSignal.timeout(5_000), cache: "no-store",
  });
  if (!response.ok) throw new Error("Google token request failed.");
  const token: { access_token?: string; refresh_token?: string; scope?: string } = await response.json();
  if (!token.access_token) throw new Error("Google did not return an access token.");
  return { ...token, access_token: token.access_token };
}

export async function finishGoogleOAuth(origin: string, admin: string, query: URLSearchParams, cookie?: string) {
  const code = query.get("code");
  if (!code || !cookie || query.has("error")) throw new Error("Google authorisation was not completed.");
  const flow = unseal<{ state: string; admin: string; verifier: string; origin: string; expires: number }>(cookie, "oauth");
  if (flow.state !== query.get("state") || flow.admin !== admin || flow.origin !== origin || flow.expires <= Date.now()) {
    throw new Error("Google authorisation has expired or does not match this admin session.");
  }
  const token = await googleToken({ code, redirect_uri: origin + googleCallback, code_verifier: flow.verifier, grant_type: "authorization_code" });
  if (!token.refresh_token || !token.scope?.split(" ").includes(googleScope)) throw new Error("Google did not grant offline Gmail access.");
  const response = await fetch("https://openidconnect.googleapis.com/v1/userinfo", {
    headers: { Authorization: `Bearer ${token.access_token}` }, signal: AbortSignal.timeout(5_000), cache: "no-store",
  });
  if (!response.ok) throw new Error("Google account lookup failed.");
  const account: { email?: string; email_verified?: boolean } = await response.json();
  if (!account.email || !account.email_verified || !emailAddress.test(account.email)) throw new Error("Google did not return a verified email address.");
  return { mode: "google", from: account.email, refreshToken: token.refresh_token } satisfies SmtpSettings;
}

export async function smtpTransport(settings: SmtpSettings) {
  const limits = { connectionTimeout: 3_000, greetingTimeout: 3_000, socketTimeout: 5_000 };
  if (settings.mode === "google") {
    const token = await googleToken({ refresh_token: settings.refreshToken, grant_type: "refresh_token" });
    return nodemailer.createTransport({ ...limits, host: "smtp.gmail.com", port: 465, secure: true,
      auth: { type: "OAuth2", user: settings.from, accessToken: token.access_token },
    });
  }
  const addresses = await lookup(settings.host, { all: true });
  const trusted = process.env.SMTP_TRUSTED_HOSTS?.split(",").map((host) => host.trim().toLowerCase()).includes(settings.host);
  if (!addresses.length || (!trusted && addresses.some(({ address }) => ipaddr.process(address).range() !== "unicast"))) {
    throw new Error("The SMTP host does not resolve to an allowed address.");
  }
  // Pin the checked address so a second lookup cannot change the destination.
  return nodemailer.createTransport({ ...limits, host: addresses[0].address, port: settings.port,
    secure: settings.tls === "implicit", requireTLS: settings.tls === "starttls", tls: { servername: settings.host },
    auth: settings.user ? { user: settings.user, pass: settings.password } : undefined,
  });
}

export async function verifySmtp(settings: SmtpSettings) {
  const transport = await smtpTransport(settings);
  try {
    await transport.verify();
  } finally {
    transport.close();
  }
}
