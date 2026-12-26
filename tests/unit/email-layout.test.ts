import { expect, it } from 'vitest';
import nodemailer from 'nodemailer';
import { buildEmail } from '@/lib/email/dispatcher-templates';
import { logo } from '@/lib/email/layout';
import { STATUS_NEXT_STEPS } from '@/lib/email/templates';
import { APPLICATION_STATUSES } from '@/lib/workflow/transitions';

it('renders all application stages with their next step in both alternatives', () => {
  for (const status of APPLICATION_STATUSES) {
    const nextStep = STATUS_NEXT_STEPS[status];
    const mail = buildEmail('status-change', { status, nextStep })!;
    expect(mail.text).toContain(nextStep);
    expect(mail.html).toContain(nextStep);
    expect(mail.text).toContain('https://internship.jalanin.com/privacy');
  }
});

it('embeds a PNG alongside the verification link and plain-text alternative', async () => {
  const verifyUrl = 'https://internship.jalanin.com/auth/verify?token=example';
  const mail = buildEmail('verify-email', { verifyUrl })!;
  expect(mail.text).toContain(verifyUrl);
  expect(mail.html).toContain(`href="${verifyUrl}"`);
  expect(mail.html).toContain(`cid:${logo.cid}`);
  const transport = nodemailer.createTransport({ streamTransport: true, buffer: true });
  const result = await transport.sendMail({ ...mail, attachments: [logo] });
  for (const part of ['multipart/alternative', 'text/plain', 'text/html', 'multipart/related', 'image/png', `Content-ID: <${logo.cid}>`]) {
    expect(result.message.toString()).toContain(part);
  }
});
