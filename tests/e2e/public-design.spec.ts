import { chromium, expect, test } from "@playwright/test";

test("editorial masthead aligns the brand left and navigation and account actions right", async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  for (const selector of [".public-main", ".learn-footer-heading", ".learn-footer-content"]) {
    const box = await page.locator(selector).boundingBox();
    expect(box?.width, selector).toBe(1440);
    expect(box?.x, selector).toBe(240);
  }
  const header = await page.locator(".public-header").boundingBox();
  expect(header?.width).toBe(1920);
  expect(header?.x).toBe(0);
  await expect(page.locator(".public-header")).toHaveCSS("background-color", "rgb(255, 255, 255)");
  await expect(page.locator(".public-header")).toHaveCSS("border-radius", "0px 0px 16px 16px");
  await expect(page.locator(".public-header")).toHaveCSS("backdrop-filter", "none");
  const brand = await page.locator(".public-brand").boundingBox();
  const navigation = await page.getByRole("navigation", { name: "Primary" }).boundingBox();
  const account = await page.locator(".public-account").boundingBox();
  expect(brand!.x).toBe(320);
  expect(navigation!.x).toBeGreaterThan(960);
  expect(account!.x).toBeGreaterThan(navigation!.x + navigation!.width);
  expect(account!.x + account!.width).toBe(1600);
  await expect(page.locator(".public-header")).toHaveCSS("border-top-width", "0px");
  await expect(page.locator(".public-brand img")).toHaveAttribute("alt", "Jalanin Internship Program");
  await expect(page.locator('.public-header nav[aria-label="Primary"] a').first()).toHaveCSS("font-weight", "400");
  await expect(page.locator(".public-header-cta").first()).toHaveCSS("border-radius", "999px");
  await expect(page.locator(".public-header-cta").first()).toHaveCSS("background-color", "rgb(16, 37, 104)");
  await expect(page.locator(".public-header-cta").first().locator("svg")).toHaveCount(0);
  await expect(page.locator('.public-header a[href="/admin"]')).toHaveCount(0);
  await expect(page.locator(".public-header").getByRole("button", { name: /log out|sign out/i })).toHaveCount(0);
  for (const selector of [".learn-intro-strip", ".learn-section", ".learn-about"]) {
    for (const section of await page.locator(selector).all()) {
      const box = await section.boundingBox();
      expect(box!.x).toBeGreaterThanOrEqual(232);
      expect(box!.x + box!.width).toBeLessThanOrEqual(1688);
    }
  }
  const hero = await page.locator(".learn-hero").boundingBox();
  expect(hero?.x).toBe(0);
  expect(hero?.width).toBe(1920);
  await expect(page.locator(".learn-intro-strip")).toHaveCount(0);
  expect(header!.y).toBe(0);
  expect(hero!.y).toBeCloseTo(header!.height - 16);
  const heading = await page.locator("#hero-heading").boundingBox();
  expect(Math.abs(heading!.x + heading!.width / 2 - 960)).toBeLessThanOrEqual(1);
  await expect(page.locator("#hero-heading")).toHaveCSS("font-weight", "400");
  await expect(page.locator("#hero-heading em")).toHaveCSS("font-weight", "400");
  await expect(page.locator(".origin-hero-description")).toHaveText("Compare roles and dates before you apply. If your application moves forward, we’ll email you a quote covering your placement, visa, accommodation and on-the-ground support.");
  await expect(page.locator(".origin-hero-proof")).toHaveCount(0);
  await page.goto("/missing-public-page");
  await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();
  await expect(page.getByRole("banner")).toHaveCSS("border-radius", "0px");
  await expect(page.locator(".public-state")).toHaveCSS("border-radius", "12px");
});

test("the hero lines up with the navbar with a classic scrollbar", async ({ baseURL }) => {
  const browser = await chromium.launch({
    ignoreDefaultArgs: ["--hide-scrollbars"],
    args: ["--disable-features=OverlayScrollbar"],
  });
  try {
    const page = await browser.newPage({ baseURL, viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
    await page.goto("/");
    await page.addStyleTag({ content: "html::-webkit-scrollbar { width: 16px; height: 16px; }" });

    const widths = await page.evaluate(() => ({
      viewport: innerWidth,
      content: document.documentElement.clientWidth,
      document: document.documentElement.scrollWidth,
    }));
    expect(widths.content).toBeLessThan(widths.viewport);
    expect(widths.document).toBe(widths.content);
    const nav = await page.getByRole("banner").boundingBox();
    const hero = await page.locator(".origin-hero").boundingBox();
    expect(hero!.x).toBeCloseTo(nav!.x);
    expect(hero!.width).toBeCloseTo(nav!.width);
  } finally {
    await browser.close();
  }
});

test("the public masthead stays pinned above the page on desktop and mobile", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const width of [375, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    const header = page.getByRole("banner");
    await expect(header).toHaveCSS("position", "sticky");
    await expect(header).not.toHaveCSS("box-shadow", "none");
    if (width === 375) {
      await expect(header).toHaveCSS("border-radius", "0px 0px 10px 10px");
    }
    const featured = page.getByRole("region", { name: "Featured internships" });
    await page.evaluate(() => document.getElementById("featured")!.scrollIntoView());
    expect(await page.evaluate(() => scrollY)).toBeGreaterThan(0);
    const bounds = await header.boundingBox();
    expect(bounds!.y).toBe(0);
    expect((await featured.boundingBox())!.y).toBeGreaterThanOrEqual(bounds!.height);
  }
});

test("footer uses the approved type scale and preserves navigation", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const width of [375, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    const footer = page.getByRole("contentinfo");
    await footer.scrollIntoViewIfNeeded();
    await expect(footer.getByRole("heading", { name: "Go further. Learn by doing." })).toHaveCSS("font-size", width === 375 ? "35px" : "37.5px");
    await expect(footer.getByRole("img", { name: "Jalanin Internship Program" })).toBeVisible();
    await expect(footer.getByRole("link", { name: "Privacy policy" })).toHaveAttribute("href", "/privacy");
    await expect(footer.getByRole("link", { name: "Terms of service" })).toHaveAttribute("href", "/terms");
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
  }
});

test("public motion survives navigation and respects live reduced-motion changes", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  await page.locator(".learn-hero .learn-hero-action").click();
  await expect(page).toHaveURL(/opportunities/);
  await page.goBack();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator("#hero-heading")).toHaveCSS("opacity", "1");
  await page.locator("#how-it-works").scrollIntoViewIfNeeded();
  await expect(page.locator(".learn-process-step").first()).toHaveCSS("opacity", "1");
  expect(errors).toEqual([]);
});

test("the opportunities tab is highlighted only on opportunity pages", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");

  const navigation = page.getByRole("navigation", { name: "Primary" });
  const opportunities = navigation.getByRole("link", { name: "Internships", exact: true });
  await expect(navigation.locator("[aria-current]")).toHaveCount(0);
  await expect(opportunities).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
  await expect(opportunities).toHaveCSS("text-decoration-color", "rgba(0, 0, 0, 0)");

  await opportunities.click();
  await expect(page).toHaveURL(/\/opportunities$/);
  await page.mouse.move(0, 0);
  await expect(opportunities).toHaveAttribute("aria-current", "page");
  await expect(opportunities).toHaveCSS("text-decoration-color", "rgb(16, 37, 104)");
});

test("navbar uses regular compact typography on desktop and mobile", async ({ page }) => {
  for (const width of [320, 375, 899, 900, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    const header = page.locator(".origin-nav");
    if (width < 900) {
      await header.getByRole("button", { name: "Menu" }).click();
      await expect(header.getByRole("navigation", { name: "Mobile" })).toBeVisible();
    }
    const labels = header.locator(width < 900
      ? ".public-menu-toggle, .public-mobile-link, .public-mobile-panel .public-account-link, .public-mobile-panel .public-header-cta"
      : ".public-nav-link, .public-account .public-account-link, .public-account .public-header-cta");
    for (const label of await labels.all()) {
      await expect(label).toHaveCSS("font-size", "15px");
      await expect(label).toHaveCSS("font-weight", "400");
      await expect(label).toHaveCSS("letter-spacing", "normal");
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
  }
});

test("the mobile navigation list keeps focus, active sections, and account links accessible", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 480 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");

  const menu = page.getByRole("button", { name: "Menu", exact: true });
  await menu.focus();
  await page.keyboard.press("Enter");
  const panel = page.locator("#public-mobile-navigation");
  const nav = panel.getByRole("navigation", { name: "Mobile" });
  await expect(panel).toHaveCSS("transition-duration", "0s");
  const links = nav.getByRole("link");
  await expect(links).toHaveCount(4);
  const boxes = await Promise.all((await links.all()).map((link) => link.boundingBox()));
  for (let i = 1; i < boxes.length; i++) {
    expect(boxes[i]!.x).toBe(boxes[0]!.x);
    expect(boxes[i]!.y).toBeGreaterThan(boxes[i - 1]!.y);
  }
  await expect(nav.locator("[aria-current]")).toHaveCount(0);
  await page.keyboard.press("Tab");
  const firstLink = nav.getByRole("link", { name: /^Internships/ });
  await expect(firstLink).toBeFocused();
  await expect(firstLink).toHaveCSS("outline-style", "solid");
  await page.keyboard.press("Escape");
  await expect(menu).toBeFocused();
  await expect(panel).toBeHidden();

  await menu.click();
  await nav.getByRole("link", { name: /^About/ }).click();
  await expect(page).toHaveURL(/#about$/);
  await expect(panel).toBeHidden();

  await page.evaluate(() => window.scrollTo(0, 0));
  await menu.click();
  await expect(nav.getByRole("link", { name: /^About/ })).toHaveAttribute("aria-current", "location");
  await expect(panel.getByRole("link", { name: "Log in" })).toHaveAttribute("href", "/auth/login");
  await expect(panel.getByRole("link", { name: "Sign up" })).toHaveAttribute("href", "/auth/sign-up");
  const bounds = await panel.boundingBox();
  expect(bounds!.y + bounds!.height).toBeLessThanOrEqual(480);
  await page.mouse.click(4, 400);
  await expect(panel).toBeHidden();
});

test("the mobile menu animates in both directions and resets when the layout changes", async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 800 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");

  const header = page.locator(".public-header-inner");
  const initialHeight = (await header.boundingBox())!.height;
  const panel = page.locator("#public-mobile-navigation");
  await panel.evaluate((element) => {
    element.addEventListener("transitionend", (event) => {
      if (event instanceof TransitionEvent && event.propertyName === "opacity") {
        element.dataset.lastOpacity = getComputedStyle(element).opacity;
      }
    });
  });

  const menu = page.getByRole("button", { name: "Menu", exact: true });
  await menu.click();
  await expect(panel).toHaveAttribute("data-last-opacity", "1");
  await expect(panel).not.toHaveAttribute("inert", "");
  await page.keyboard.press("Escape");
  await expect(panel).toHaveAttribute("inert", "");
  await expect(panel).toHaveAttribute("data-last-opacity", "0");
  await expect(panel).toBeHidden();
  await expect(menu).toBeFocused();

  await menu.click();
  await page.setViewportSize({ width: 900, height: 800 });
  await expect(page.getByRole("navigation", { name: "Primary" })).toBeVisible();
  expect((await header.boundingBox())!.height).toBeGreaterThan(initialHeight);
  await page.setViewportSize({ width: 899, height: 800 });
  await expect(menu).toHaveAttribute("aria-expanded", "false");
  await expect(panel).toBeHidden();
});

test("hero typography follows the approved responsive scale on desktop and mobile", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const width of [375, 767, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    const hero = page.locator(".origin-hero");
    const heading = hero.getByRole("heading", { level: 1 });
    await expect(heading).toHaveCSS("font-size", width < 880 ? "44px" : "72px");
    await expect(heading).toHaveCSS("font-weight", "400");
    await expect(heading.locator("em")).toHaveCSS("font-style", "normal");
    await expect(hero.locator(".origin-kicker")).toHaveCSS("text-transform", "none");
    await expect(hero.locator(".origin-hero-description")).toHaveCSS("font-size", width <= 767 ? "17.5px" : "18px");
    await expect(hero.locator(".origin-hero-description")).toHaveCSS("letter-spacing", "normal");
    const action = hero.locator(".origin-hero-action");
    await expect(action).toHaveCSS("font-size", "15px");
    await expect(action).toHaveCSS("font-weight", "400");
    await expect(action).toHaveAttribute("href", "/opportunities");
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
  }
});

test("featured internships use compact responsive rows and preserve discovery links", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const width of [375, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    const section = page.locator(".featured-internships");
    await expect(section.getByRole("heading", { name: "Featured internships" })).toBeVisible();
    await expect(section.getByRole("link", { name: "View all internships" })).toHaveAttribute("href", "/opportunities");
    await expect(section.locator(".learn-opportunity-grid")).toHaveCSS("grid-template-columns", /\d/);
    for (const card of await section.locator(".featured-role-row").all()) {
      await expect(card.locator(".featured-role-action")).toHaveAttribute("href", /^\/opportunities\//);
      await expect(card).toHaveCSS("border-radius", "0px");
      const box = await card.boundingBox();
      expect(box!.x).toBeGreaterThanOrEqual(0);
      expect(box!.x + box!.width).toBeLessThanOrEqual(width);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
  }
});

test("the landing field guide links to each chapter without JavaScript", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, reducedMotion: "reduce" });
  try {
    const page = await context.newPage();
    for (const width of [320, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/");
      const explore = page.getByRole("link", { name: "On this page" });
      await explore.click();
      await expect(page).toHaveURL(/#landing-index$/);

      const index = page.getByRole("navigation", { name: "On this page" });
      const links = index.getByRole("link");
      await expect(links).toHaveCount(4);
      const boxes = await Promise.all((await links.all()).map((link) => link.boundingBox()));
      expect(boxes[0]!.y).toBe(boxes[1]!.y);
      if (width === 320) expect(boxes[2]!.y).toBeGreaterThan(boxes[0]!.y);
      else expect(boxes[2]!.y).toBe(boxes[0]!.y);

      const targets = [
        ["Featured roles", "#featured", "Featured internships"],
        ["Application steps", "#how-it-works", "How to apply"],
        ["Common questions", "#faq", "Frequently asked questions"],
        ["About Jalanin", "#about", "About Jalanin"],
      ];
      for (let position = 0; position < targets.length; position++) {
        const [label, hash, heading] = targets[position];
        await explore.click();
        for (let tab = 0; tab <= position; tab++) await page.keyboard.press("Tab");
        const link = index.getByRole("link", { name: label, exact: true });
        await expect(link).toBeFocused();
        await expect(link).toHaveCSS("outline-style", "solid");
        await page.keyboard.press("Enter");
        expect(new URL(page.url()).hash).toBe(hash);
        await expect(page.getByRole("heading", { name: heading, exact: true })).toBeInViewport();
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
    }
  } finally {
    await context.close();
  }
});

test("public content and hero action remain available without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("/");
  await expect(page.locator("#hero-heading")).toBeVisible();
  await page.locator(".learn-hero .learn-hero-action").click();
  await expect(page).toHaveURL(/opportunities/);
  await expect(page.getByRole("form", { name: "Search and filter internships" })).toBeVisible();
  await context.close();
});

test("secondary public routes fit small and large viewports", async ({ page }) => {
  for (const width of [320, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const route of ["/auth/sign-up", "/auth/forgot-password", "/auth/reset-password", "/terms", "/opportunities/hotel-operations-singapore"]) {
      await page.goto(route);
      await expect(page.locator("main h1")).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `${route} at ${width}`).toBeLessThanOrEqual(1);
    }
  }
});

test("mobile navigation dismisses with Escape and landing sections render", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const menu = page.locator('button[aria-controls="public-mobile-navigation"]');
  await expect(page.locator(".origin-hero-description")).toHaveCSS("font-size", "17.5px");
  await menu.click();
  await expect(menu).toHaveAttribute("aria-expanded", "true");
  await page.keyboard.press("Escape");
  await expect(menu).toHaveAttribute("aria-expanded", "false");
  for (const id of ["how-it-works", "about", "contact"]) {
    await page.locator(`#${id}`).scrollIntoViewIfNeeded();
    await expect(page.locator(`#${id}`)).toBeVisible();
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: "/tmp/opencode/jalanin-g-mobile.png", fullPage: true });
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.reload();
  await page.locator("#about").scrollIntoViewIfNeeded();
  await page.waitForFunction(() => Array.from(document.querySelectorAll<HTMLImageElement>(".learn-hero img, .learn-about img")).every((image) => image.complete && image.naturalWidth > 0));
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: "/tmp/opencode/jalanin-g-desktop.png", fullPage: true });
});

test("editorial sections retain functional links, labels and the workplace hero photo", async ({ page }) => {
  for (const width of [320, 375, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    const heroPhoto = page.locator(".learn-hero img");
    await expect(heroPhoto).toBeVisible();
    await expect(heroPhoto).toHaveJSProperty("complete", true);
    expect(await heroPhoto.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
    await expect(page.getByRole("heading", { name: "How to apply" })).toBeVisible();
    await expect(page.getByRole("form", { name: "Contact Jalanin" })).toBeVisible();
    await expect(page.getByRole("link", { name: /Browse internships/ }).first()).toHaveAttribute("href", "/opportunities");
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), `landing width ${width}`).toBeLessThanOrEqual(1);
    await page.goto("/opportunities");
    await expect(page.getByRole("heading", { name: /Available internships/ })).toBeVisible();
    await expect(page.getByRole("form", { name: "Search and filter internships" })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), `directory width ${width}`).toBeLessThanOrEqual(1);
  }
});
