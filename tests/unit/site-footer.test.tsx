import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SiteFooter } from "@/components/layout/site-footer";

describe("public footer main-site link", () => {
  afterEach(() => vi.unstubAllEnvs());

  it.each(["https://main.example.org/", "http://localhost:4000/home"])(
    "renders an external link to %s without changing the internal home link",
    (url) => {
      vi.stubEnv("NEXT_PUBLIC_JALANIN_HOME_URL", url);
      const markup = renderToStaticMarkup(<SiteFooter />);

      expect(markup).toContain(`<a class="learn-footer-home" href="${url}">`);
      expect(markup).toContain("Back to Jalanin");
      expect(markup).toContain('aria-label="Jalanin Internship Programme — home"');
      expect(markup).not.toContain("Your next chapter starts here.");
    },
  );

  it.each([undefined, "", "   ", "/about", "//main.example.org", "https:main.example.org", "javascript:alert(1)", "https://user:pass@main.example.org"])(
    "uses the live main website for an unset or invalid destination (%s)",
    (url) => {
      vi.stubEnv("NEXT_PUBLIC_JALANIN_HOME_URL", url);
      vi.stubEnv("NEXT_PUBLIC_APP_URL", "https://live-jip.example.org");
      const markup = renderToStaticMarkup(<SiteFooter />);

      expect(markup).toContain('href="https://jalanin.com/"');
      expect(markup).toContain("Back to Jalanin");
    },
  );
  it("uses the staging main website on staging when no override is set", () => {
    vi.stubEnv("NEXT_PUBLIC_JALANIN_HOME_URL", "");
    vi.stubEnv("NEXT_PUBLIC_APP_URL", "https://staging.jalanin.com/");
    expect(renderToStaticMarkup(<SiteFooter />)).toContain('href="https://staging1.jalanin.com/"');
  });
});
