import { APPLICATION_STATUSES } from "@/lib/workflow/transitions";

export function notificationKey(template: string, payload: Record<string, unknown>) {
  return template === "status-change" ? `status-change:${payload.status}` : template;
}

export const notificationGroups = [
  { title: "Team alerts", items: [
    { key: "contact-notify", label: "Contact enquiries" },
    { key: "admin-new-registration", label: "Student registrations" },
    { key: "admin-new-application", label: "New applications" },
    { key: "admin-revision", label: "Application revisions" },
  ] },
  { title: "Student application updates", items: [
    ...APPLICATION_STATUSES.map(status => ({
      key: notificationKey("status-change", { status }),
      label: status === "New" ? "Application received" : status === "Quotation Sent" ? "Quotation sent (status only)" : status,
    })),
    { key: "quotation-sent", label: "Detailed quotation with amount and terms" },
  ] },
  { title: "Account access", items: [
    { key: "verify-email", label: "Email verification" },
    { key: "password-reset", label: "Password reset" },
  ] },
];

export const notificationKeys = notificationGroups.flatMap(group => group.items.map(item => item.key));

export type Preferences = { disabled: string[]; revision: number };
