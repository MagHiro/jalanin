import { emailReplyTo } from "./provider";
import {
  adminAlertEmail,
  passwordResetEmail,
  quotationEmail,
  statusChangeEmail,
  verifyEmail,
} from "./templates";
import { details, layout } from './layout';

/**
 * Rebuild a sendable email from an outbox payload. Payloads stay minimal
 * (no CV bytes, no secrets) — everything needed to render is captured at
 * enqueue time so retries don't re-read mutable rows.
 */
export function buildEmail(
  templateKey: string,
  payload: Record<string, unknown>,
): { subject: string; html: string; text: string; replyTo?: string } | null {
  const str = (k: string): string => String(payload[k] ?? "");
  switch (templateKey) {
    case "quotation-sent":
      return {
        ...quotationEmail({
          studentName: str("studentName"),
          internshipTitle: str("internshipTitle"),
          applicationRef: str("applicationRef"),
          amountMinor: Number(payload.amountMinor ?? 0),
          terms: str("terms"),
          replyTo: emailReplyTo(),
        }),
        replyTo: emailReplyTo(),
      };
    case "status-change":
      return {
        ...statusChangeEmail({
          studentName: str("studentName"),
          internshipTitle: str("internshipTitle"),
          applicationRef: str("applicationRef"),
          status: str("status"),
          nextStep: str("nextStep"),
        }),
        replyTo: emailReplyTo(),
      };
    case "admin-new-application":
    case "admin-revision":
      return {
        ...adminAlertEmail({
          applicantName: str("applicantName"),
          applicantEmail: str("applicantEmail"),
          internshipTitle: str("internshipTitle"),
          applicationRef: str("applicationRef"),
          adminUrl: str("adminUrl"),
          kind:
            templateKey === "admin-new-application"
              ? "new_application"
              : "revision_re_review",
        }),
      };
    case "verify-email":
      return verifyEmail({ verifyUrl: str("verifyUrl") });
    case "password-reset":
      return passwordResetEmail({ resetUrl: str("resetUrl") });
    case "admin-new-registration":
      return {
        subject: "New internship programme registration",
        ...layout('New student registration', `<p>A student registered for the Jalanin Internship Programme.</p>${details([['Student email', str('studentEmail')]])}`,
          `A student registered for the Jalanin Internship Programme with ${str('studentEmail')}.`, 'Admin notifications'),
      };
    case "contact-notify": {
      // Visitor-supplied content: escape for HTML, keep plain text raw.
      const subject = `Contact enquiry — ${str("subject") || str("name")}`.replace(/[\r\n]+/g, " ");
      const rows: [string, string][] = [['Name', str('name')], ['Email', str('email')]];
      if (str('audience')) rows.push(['Enquirer', str('audience')]);
      if (str('internship')) rows.push(['Internship', str('internship')]);
      if (str('subject')) rows.push(['Subject', str('subject')]);
      rows.push(['Message', str('message')]);
      return {
        subject,
        ...layout('New contact enquiry', details(rows), rows.map(([key, value]) => `${key}: ${value}`).join('\n'), 'Admin notifications'),
      };
    }
    default:
      return null;
  }
}
