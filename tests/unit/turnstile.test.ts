import { afterEach, describe, expect, it, vi } from "vitest";
import { verifyTurnstile } from "../../src/lib/security/ratelimit";

vi.mock("@/lib/db/client", () => ({ db: {} }));

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("production contact verification", () => {
  it("accepts only a successful token from the internship contact form", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("NEXT_PUBLIC_APP_URL", "https://internship.jalanin.com");
    vi.stubEnv("TURNSTILE_SECRET_KEY", "production-widget-secret");
    const result = { success: true, hostname: "internship.jalanin.com", action: "contact_enquiry" };
    vi.stubGlobal("fetch", vi.fn()
      .mockResolvedValueOnce(Response.json(result))
      .mockResolvedValueOnce(Response.json({ ...result, hostname: "jalanin.com" }))
      .mockResolvedValueOnce(Response.json({ ...result, action: "form_submit" }))
      .mockResolvedValueOnce(Response.json({ ...result, success: false })));

    await expect(verifyTurnstile("valid")).resolves.toBe(true);
    await expect(verifyTurnstile("wrong-host")).resolves.toBe(false);
    await expect(verifyTurnstile("wrong-action")).resolves.toBe(false);
    await expect(verifyTurnstile("invalid")).resolves.toBe(false);
  });
});
