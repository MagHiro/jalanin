const brand = 'Jalanin Internship Programme'
const origin = 'https://internship.jalanin.com'
const logoWidth = 212
const address = '1 North Bridge Road, #11-04, Singapore 179094'
const contact = 'business@jalanin.com'

export const logo = {
  filename: 'jalanin.png', path: 'public/email-logo.png', cid: 'logo@jalanin.com',
  contentType: 'image/png', contentDisposition: 'inline' as const,
}

export function esc(s: string) {
  return s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
}

export function button(label: string, url: string) {
  if (!/^https?:\/\//i.test(url)) return ''
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
    <td bgcolor="#142755" style="border-radius:24px;mso-padding-alt:13px 24px">
    <a href="${esc(url)}" style="display:inline-block;padding:13px 24px;color:#ffffff;text-decoration:none;font:bold 16px/22px Arial,sans-serif">${esc(label)}</a></td>
  </tr></table>`
}

export function details(rows: [string, string][]) {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="table-layout:fixed;background:#f1f6ff;border-radius:12px">${rows.map(([label, value]) =>
    `<tr><td style="padding:12px 18px;color:#142755;font:16px/24px Arial,sans-serif;word-wrap:break-word;overflow-wrap:anywhere"><strong style="font-size:13px;color:#425b84">${esc(label)}</strong><br>${esc(value).replace(/\r?\n/g, '<br>')}</td></tr>`).join('')}</table>`
}

export function layout(title: string, bodyHtml: string, bodyText: string, category = 'Your application') {
  const link = 'color:#2354a0;text-decoration:underline'
  // Fixed-width wrapper for Word-based Outlook; fluid on small screens even without media queries.
  const html = `<!doctype html><html lang="en-GB"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1"><meta name="x-apple-disable-message-reformatting">
<title>${esc(title)}</title><style>@media only screen and (max-width:480px){.pad{padding:24px 18px!important}.title{font-size:26px!important;line-height:32px!important}}</style></head>
<body style="margin:0;padding:0;background:#edf3fb">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#edf3fb"><tr><td align="center" style="padding:24px 8px">
<!--[if mso]><table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0"><tr><td><![endif]-->
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#ffffff" style="max-width:600px;table-layout:fixed;border-radius:20px">
<tr><td class="pad" style="padding:28px 36px"><img src="cid:${logo.cid}" alt="${brand}" width="${logoWidth}" style="display:block;border:0;max-width:100%;height:auto;color:#142755;font:bold 16px Arial,sans-serif"></td></tr>
<tr><td class="pad" bgcolor="#142755" style="padding:26px 36px;border-left:5px solid #e1b965;color:#ffffff;font-family:Arial,sans-serif">
<strong style="color:#ffdc92;font-size:12px;letter-spacing:1.5px;text-transform:uppercase">${esc(category)}</strong>
<h1 class="title" style="margin:8px 0 0;font:bold 30px/36px Arial,sans-serif;color:#ffffff">${esc(title)}</h1></td></tr>
<tr><td class="pad" style="padding:16px 36px 22px;color:#243854;font:16px/25px Arial,sans-serif;word-wrap:break-word;overflow-wrap:anywhere">${bodyHtml}</td></tr>
<tr><td class="pad" style="padding:22px 36px;border-top:1px solid #dee7f4;color:#465b79;font:13px/21px Arial,sans-serif">
<strong>${brand}</strong><br>${address}<br><a style="${link}" href="mailto:${contact}">${contact}</a> &nbsp;·&nbsp; <a style="${link}" href="${origin}/privacy">Privacy policy</a>
</td></tr></table><!--[if mso]></td></tr></table><![endif]--></td></tr></table></body></html>`
  return { html, text: `${brand} | ${category}\n${title}\n\n${bodyText}\n\n${brand}\n${address}\n${contact}\nPrivacy policy: ${origin}/privacy` }
}
