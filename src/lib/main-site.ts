export function mainSiteLink(path?: string) {
  const configured = process.env.NEXT_PUBLIC_JALANIN_HOME_URL?.trim();
  const fallback = /^https?:\/\/staging\.jalanin\.com(?:[:/]|$)/i.test(process.env.NEXT_PUBLIC_APP_URL ?? "")
    ? "https://staging1.jalanin.com"
    : "https://jalanin.com";
  try {
    const url = new URL(configured || fallback);
    if ((!configured || /^https?:\/\//i.test(configured)) && !url.username && !url.password) {
      return path ? new URL(path, url.origin).href : url.href;
    }
  } catch {
    // A malformed environment value should not break public navigation.
  }
  return new URL(path ?? "/", fallback).href;
}
