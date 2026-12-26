// Branded transactional templates. Quotation emails carry SGD amount +
// student-facing terms + reply instructions (D03); internal notes are NEVER
// rendered into student mail (ADM-APP-11). No expiry is ever claimed (B01).
import { formatSgd } from "@/lib/workflow/transitions";

import { button, details, esc, layout } from './layout';

export interface QuotationEmailInput {
  studentName: string;
  internshipTitle: string;
  applicationRef: string;
  amountMinor: number;
  terms: string;
  replyTo: string;
}

export function quotationEmail(input: QuotationEmailInput): {
  subject: string;
  html: string;
  text: string;
} {
  const amount = formatSgd(input.amountMinor);
  const subject = `Your Jalanin quotation — ${input.internshipTitle} (${input.applicationRef})`;
  const bodyHtml = `<p>Dear ${esc(input.studentName)},</p>
<p>Thank you for your application for <strong>${esc(input.internshipTitle)}</strong> (reference <strong>${esc(input.applicationRef)}</strong>).</p>
${details([['Your custom quotation', amount], ['Quotation terms', input.terms]])}
<p><strong>To accept or decline, simply reply to this email.</strong> Our team will confirm the next steps with you.</p>`;
  const bodyText = `Dear ${input.studentName},\n\nThank you for your application for ${input.internshipTitle} (reference ${input.applicationRef}).\n\nYour custom quotation is: ${amount}\n\nQuotation terms:\n${input.terms}\n\nTo accept or decline, simply reply to this email. Our team will confirm the next steps with you.`;
  const { html, text } = layout("Your internship quotation", bodyHtml, bodyText);
  return { subject, html, text };
}

export interface StatusEmailInput {
  studentName: string;
  internshipTitle: string;
  applicationRef: string;
  status: string;
  nextStep: string;
}

export function statusChangeEmail(input: StatusEmailInput): {
  subject: string;
  html: string;
  text: string;
} {
  const subject = `Update on your Jalanin application (${input.applicationRef}) — ${input.status}`;
  const bodyHtml = `<p>Dear ${esc(input.studentName)},</p>
${details([['Internship', input.internshipTitle], ['Reference', input.applicationRef], ['Application status', input.status]])}
<p>${esc(input.nextStep)}</p>`;
  const bodyText = `Dear ${input.studentName},\n\nYour application for ${input.internshipTitle} (reference ${input.applicationRef}) is now: ${input.status}.\n\n${input.nextStep}`;
  const { html, text } = layout(`Application update: ${input.status}`, bodyHtml, bodyText);
  return { subject, html, text };
}

export interface AdminAlertInput {
  applicantName: string;
  applicantEmail: string;
  internshipTitle: string;
  applicationRef: string;
  adminUrl: string;
  kind: "new_application" | "revision_re_review";
}

export function adminAlertEmail(input: AdminAlertInput): {
  subject: string;
  html: string;
  text: string;
} {
  const isNew = input.kind === "new_application";
  const subject = isNew
    ? `New application — ${input.internshipTitle} (${input.applicationRef})`
    : `Re-review required — ${input.internshipTitle} (${input.applicationRef})`;
  const bodyHtml = `<p>A student ${isNew ? "submitted a new application" : "updated a submitted application (re-review required)"}.</p>
${details([['Applicant', input.applicantName], ['Email', input.applicantEmail], ['Internship', input.internshipTitle], ['Reference', input.applicationRef]])}
<p>No CV is attached. Sign in to the dashboard to review documents.</p>
${button('Review application', input.adminUrl)}`;
  const bodyText = `A student ${isNew ? "submitted a new application" : "updated a submitted application (re-review required)"}.\nApplicant: ${input.applicantName} (${input.applicantEmail})\nInternship: ${input.internshipTitle}\nReference: ${input.applicationRef}\nOpen: ${input.adminUrl}\nNo CV is attached; open the secure link to review documents.`;
  const { html, text } = layout(isNew ? 'New application' : 'Application updated', bodyHtml, bodyText, 'Admin notifications');
  return { subject, html, text };
}

export const STATUS_NEXT_STEPS: Record<string, string> = {
  New: "We have received your application and will begin our review shortly.",
  "In Review": "Our team is reviewing your application. We will contact you with a custom quotation.",
  "Quotation Sent": "If you have questions about your quotation, reply to this email and our team will help.",
  Accepted: "Your placement has been accepted. Our team will contact you about preparation steps.",
  Rejected: "Thank you for your interest. Please contact us if you would like feedback or alternatives.",
  Completed: "Your internship journey is marked complete. Thank you for travelling with Jalanin.",
};

export function verifyEmail(input: { verifyUrl: string }): {
  subject: string;
  html: string;
  text: string;
} {
  const subject = "Verify your Jalanin account email";
  const bodyHtml = `<p>Welcome to Jalanin Internships.</p>
<p>Confirm this email address to finish setting up your student account:</p>
${button('Verify my email', input.verifyUrl)}
<p>This link expires in 24 hours. If you did not create this account, ignore this email.</p>`;
  const bodyText = `Welcome to Jalanin Internships.\n\nConfirm this email address to finish setting up your student account:\n${input.verifyUrl}\n\nThis link expires in 24 hours. If you did not create this account, ignore this email.`;
  const { html, text } = layout("Verify your email", bodyHtml, bodyText, 'Student account');
  return { subject, html, text };
}

export function passwordResetEmail(input: { resetUrl: string }): {
  subject: string;
  html: string;
  text: string;
} {
  const subject = "Reset your Jalanin password";
  const bodyHtml = `<p>We received a request to reset your Jalanin Internships password.</p>
${button('Choose a new password', input.resetUrl)}
<p>This link expires in 1 hour. If you did not request this, ignore this email — your password is unchanged.</p>`;
  const bodyText = `We received a request to reset your Jalanin Internships password.\n\nChoose a new password:\n${input.resetUrl}\n\nThis link expires in 1 hour. If you did not request this, ignore this email — your password is unchanged.`;
  const { html, text } = layout("Reset your password", bodyHtml, bodyText, 'Account security');
  return { subject, html, text };
}
