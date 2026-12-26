import { NextRequest } from "next/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { smtpAdminRoutes } from "../../src/lib/email/smtp-admin-routes";
import type { SmtpSettings } from "../../src/lib/email/admin-smtp";

const transport = vi.hoisted(() => ({ create: vi.fn(), verify: vi.fn(), close: vi.fn() }));
vi.mock("nodemailer", () => ({ default: { createTransport: transport.create } }));
vi.mock("node:dns/promises", () => ({ lookup: async (host: string) => [{ address: host === "internal.example" ? "127.0.0.1" : "192.0.2.1" }] }));

const origin = "https://staging.jalanin.com";
const endpoint = origin + "/api/admin/smtp-settings";
const callback = origin + "/auth/callback/google";
const smtp = { action: "save-manual", host: "relay.example", port: "587", tls: "starttls",
  from: "sender@example.com", user: "sender", password: "relay-password" };

function setup() {
  vi.stubEnv("SMTP_SETTINGS_KEY", "a1".repeat(32));
  vi.stubEnv("SMTP_GOOGLE_CLIENT_ID", "google-client");
  vi.stubEnv("SMTP_GOOGLE_CLIENT_SECRET", "google-secret");
  vi.stubEnv("SMTP_TRUSTED_HOSTS", "relay.example");
  transport.create.mockReturnValue(transport);
  transport.verify.mockResolvedValue(true);
  let settings: SmtpSettings | null = null;
  let recipient = "business@jalanin.com";
  const save = vi.fn(async (value: SmtpSettings) => { settings = value; });
  const routes = smtpAdminRoutes({
    admin: async (request) => request.headers.get("test-admin"),
    load: async () => settings,
    loadRecipient: async () => recipient,
    saveRecipient: async (email) => { recipient = email; },
    save, siteUrl: () => origin, adminPath: "/admin/configuration",
  });
  const post = (body: object, requestOrigin = origin, admin = "admin-one") => routes.POST(new NextRequest(endpoint, {
    method: "POST", headers: { origin: requestOrigin, "test-admin": admin }, body: JSON.stringify(body),
  }));
  return { routes, post, save };
}

afterEach(() => { vi.resetAllMocks(); vi.unstubAllEnvs(); vi.unstubAllGlobals(); });

describe("admin SMTP settings", () => {
  it("sets one notification recipient independently of SMTP", async () => {
    const { routes, post, save } = setup();
    const request = { action: "save-recipient", recipient: " new-inbox@example.com " };
    expect((await post(request, origin, "")).status).toBe(403);
    expect((await post(request, "https://unrelated.example")).status).toBe(403);
    expect((await post({ ...request, recipient: "a@example.com,b@example.com" })).status).toBe(400);
    expect((await post(request)).status).toBe(200);
    const response = await routes.GET(new NextRequest(endpoint, { headers: { "test-admin": "admin-one" } }));
    expect(await response.json()).toMatchObject({ settings: null, recipient: "new-inbox@example.com" });
    expect(save).not.toHaveBeenCalled();
    expect(transport.create).not.toHaveBeenCalled();
  });

  it("requires an admin and same-origin request before probing SMTP, and never returns the password", async () => {
    const { post, save } = setup();
    expect((await post(smtp, origin, "")).status).toBe(403);
    expect((await post(smtp, "https://unrelated.example")).status).toBe(403);
    expect((await post({ ...smtp, host: "internal.example" })).status).toBe(422);
    expect(transport.create).not.toHaveBeenCalled();

    const result = await post(smtp);
    expect(result.status).toBe(200);
    expect(await result.text()).not.toContain(smtp.password);
    expect(transport.create).toHaveBeenCalledWith(expect.objectContaining({
      host: "192.0.2.1", requireTLS: true, tls: { servername: "relay.example" },
    }));
    expect(save).toHaveBeenCalledTimes(1);
    expect((await post({ action: "test" })).status).toBe(200);
    expect(save).toHaveBeenCalledTimes(1);
  });

  it("keeps the old settings on failure and only connects Google after verifying Gmail with a refreshed token", async () => {
    const { routes, post, save } = setup();
    await post(smtp);
    transport.verify.mockRejectedValueOnce(new Error("SMTP declined"));
    expect((await post({ ...smtp, from: "other@example.com" })).status).toBe(422);
    expect(save).toHaveBeenCalledTimes(1);

    const start = await post({ action: "google" });
    const { authorise } = await start.json();
    const google = new URL(authorise);
    expect(google.searchParams.get("redirect_uri")).toBe(callback);
    expect(google.searchParams.get("code_challenge_method")).toBe("S256");
    const cookie = start.headers.get("set-cookie")!.split(";")[0];
    const params = new URLSearchParams({ code: "code", state: google.searchParams.get("state")! });
    const finish = (admin: string) => routes.callback(new NextRequest(`${callback}?${params}`, {
      headers: { cookie, "test-admin": admin },
    }));
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(Response.json({ access_token: "access", refresh_token: "refresh", scope: "https://mail.google.com/" }))
      .mockResolvedValueOnce(Response.json({ email: "google@example.com", email_verified: true }))
      .mockResolvedValueOnce(Response.json({ access_token: "refreshed-access" }));
    vi.stubGlobal("fetch", fetchMock);
    expect((await finish("another-admin")).headers.get("location")).toContain("googleSmtp=failed");
    expect(fetchMock).not.toHaveBeenCalled();

    const done = await finish("admin-one");
    expect(done.headers.get("location")).toContain("googleSmtp=connected");
    expect(done.headers.get("set-cookie")).toContain("Max-Age=0");
    expect(transport.create).toHaveBeenLastCalledWith(expect.objectContaining({ host: "smtp.gmail.com",
      auth: { type: "OAuth2", user: "google@example.com", accessToken: "refreshed-access" },
    }));
    expect(save).toHaveBeenLastCalledWith({ mode: "google", from: "google@example.com", refreshToken: "refresh" });
  });
});
