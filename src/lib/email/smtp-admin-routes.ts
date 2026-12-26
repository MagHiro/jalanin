import { NextRequest, NextResponse } from "next/server";
import {
  finishGoogleOAuth, googleCallback, manualSettings, publicSettings, startGoogleOAuth, verifySmtp,
  type SmtpSettings,
} from "./admin-smtp";

const cookieName = "jalanin-smtp-oauth";
const json = (body: object, status = 200) => NextResponse.json(body, {
  status, headers: { "Cache-Control": "no-store" },
});

export function smtpAdminRoutes(options: {
  admin: (request: NextRequest) => Promise<string | null>;
  load: () => Promise<SmtpSettings | null>;
  save: (settings: SmtpSettings) => Promise<void>;
  loadRecipient: () => Promise<string>;
  saveRecipient: (email: string) => Promise<void>;
  siteUrl: () => string | undefined;
  adminPath: string;
}) {
  const originFor = (request: NextRequest) => {
    const url = new URL(options.siteUrl() || request.url);
    if (url.protocol !== "https:" && process.env.NODE_ENV === "production") throw new Error("HTTPS site origin required.");
    return url.origin;
  };
  const cookieOptions = (origin: string) => ({
    path: googleCallback, secure: origin.startsWith("https:"), httpOnly: true, sameSite: "lax" as const,
  });

  return {
    async GET(request: NextRequest) {
      if (!await options.admin(request)) return json({ message: "Admin sign-in required." }, 403);
      try {
        const [settings, recipient] = await Promise.all([options.load(), options.loadRecipient()]);
        return json({ settings: publicSettings(settings), recipient });
      } catch {
        return json({ message: "SMTP settings could not be loaded." }, 503);
      }
    },
    async POST(request: NextRequest) {
      const admin = await options.admin(request);
      if (!admin) return json({ message: "Admin sign-in required." }, 403);
      try {
        const origin = originFor(request);
        if (request.headers.get("origin") !== origin) return json({ message: "Invalid request origin." }, 403);
        const body: unknown = await request.json();
        if (!body || typeof body !== "object" || !("action" in body)) return json({ message: "Invalid request." }, 400);
        if (body.action === "save-recipient") {
          const email = "recipient" in body && typeof body.recipient === "string" ? body.recipient.trim() : "";
          if (email.length > 254 || !/^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i.test(email)) {
            return json({ message: "Enter one valid notification email address." }, 400);
          }
          await options.saveRecipient(email);
          return json({ recipient: email, message: "Default notification recipient saved." });
        }
        if (body.action === "google") {
          try {
            const flow = startGoogleOAuth(origin, admin);
            const response = json({ authorise: flow.url });
            response.cookies.set(cookieName, flow.cookie, { ...cookieOptions(origin), maxAge: 600 });
            return response;
          } catch {
            return json({ message: "Google authorisation could not start. Check the server's OAuth configuration and retry." }, 503);
          }
        }
        if (body.action !== "test" && body.action !== "save-manual") return json({ message: "Invalid action." }, 400);
        const saved = await options.load();
        const settings = body.action === "test" ? saved : manualSettings(body as Record<string, unknown>, saved);
        if (!settings) return json({ message: body.action === "test" ? "No SMTP connection has been saved." :
          "Enter a valid SMTP hostname, port and sender email. Provide both a username and password, or leave both blank." }, 400);
        try {
          await verifySmtp(settings);
        } catch {
          return json({ message: settings.mode === "google"
            ? "Gmail SMTP connection failed. Reconnect Google and test again."
            : "SMTP connection failed. Check the host, port, TLS mode and credentials, then retry." }, 422);
        }
        if (body.action === "save-manual") await options.save(settings);
        return json({ settings: publicSettings(settings), message: body.action === "test"
          ? "SMTP connection verified. No email was sent." : "SMTP connection verified and saved." });
      } catch {
        return json({ message: "SMTP settings could not be processed. Check the server configuration and retry." }, 503);
      }
    },
    async callback(request: NextRequest) {
      const origin = originFor(request);
      const destination = new URL(options.adminPath, origin);
      let status = "failed";
      try {
        const admin = await options.admin(request);
        if (admin) {
          const settings = await finishGoogleOAuth(origin, admin, request.nextUrl.searchParams, request.cookies.get(cookieName)?.value);
          status = "smtp-failed";
          await verifySmtp(settings);
          status = "save-failed";
          await options.save(settings);
          status = "connected";
        }
      } catch {
        // Never put OAuth errors, tokens or SMTP credentials in redirects or logs.
      }
      destination.searchParams.set("googleSmtp", status);
      const response = NextResponse.redirect(destination, { status: 303, headers: { "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" } });
      response.cookies.set(cookieName, "", { ...cookieOptions(origin), maxAge: 0 });
      return response;
    },
  };
}
