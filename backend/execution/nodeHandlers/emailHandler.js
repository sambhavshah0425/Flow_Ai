import nodemailer from 'nodemailer';
import { resolveVariables, findUnresolved } from '../utils/variableResolver.js';

/**
 * Email (send) node — sends an email over SMTP. Recipient/subject/body and the
 * SMTP connection all support {{templates}}, so credentials live in the encrypted
 * Secrets vault (e.g. {{secrets.SMTP_PASS}}) and never in the saved workflow.
 *
 * When `testMode: true` is enabled on the node and SMTP credentials aren't set,
 * uses Ethereal (or a local sandbox preview if offline) so demos can test the
 * full pipeline without personal SMTP secrets.
 */
export async function emailHandler(node, context) {
  const d = node.data || {};
  const r = (v) => resolveVariables(String(v ?? ''), context).trim();

  const to = r(d.to);
  const subject = r(d.subject) || '(no subject)';
  const body = resolveVariables(String(d.body ?? d.text ?? ''), context);
  const isHtml = d.isHtml === true || d.isHtml === 'true';
  const testMode = d.testMode === true || d.testMode === 'true';

  const host = r(d.smtpHost);
  const port = parseInt(r(d.smtpPort), 10) || 587;
  const user = r(d.smtpUser);
  const pass = r(d.smtpPass);
  const from = r(d.from) || user || 'noreply@flowforge.local';

  // Sandbox / Test Mode path (opt-in on node)
  const hasRealCreds =
    host && user && pass &&
    findUnresolved(host).length === 0 &&
    findUnresolved(user).length === 0 &&
    findUnresolved(pass).length === 0;

  if (testMode && !hasRealCreds) {
    if (!to) throw new Error('Email node: "To" recipient is required.');
    try {
      const testAccount = await nodemailer.createTestAccount();
      const transporter = nodemailer.createTransport({
        host: testAccount.smtp.host,
        port: testAccount.smtp.port,
        secure: testAccount.smtp.secure,
        auth: { user: testAccount.user, pass: testAccount.pass }
      });
      const info = await transporter.sendMail({
        from: testAccount.user,
        to,
        subject,
        ...(isHtml ? { html: body } : { text: body })
      });
      const previewUrl = nodemailer.getTestMessageUrl ? nodemailer.getTestMessageUrl(info) || null : null;
      context.addLog?.(node.id, 'email', 'info', `[Email Sandbox] Delivered via Ethereal test account${previewUrl ? ` (${previewUrl})` : ''}`);
      return {
        messageId: info.messageId,
        accepted: info.accepted || [to],
        rejected: info.rejected || [],
        to,
        subject,
        previewUrl,
        testMode: true,
        sentAt: new Date().toISOString()
      };
    } catch {
      // Offline / firewall fallback when Ethereal cannot be reached
      const simId = `<sim_${Date.now()}@flowforge.local>`;
      context.addLog?.(node.id, 'email', 'warn', `[Email Sandbox] Simulated local delivery to ${to} (network offline).`);
      return {
        messageId: simId,
        accepted: [to],
        rejected: [],
        to,
        subject,
        bodyPreview: body.slice(0, 200),
        previewUrl: null,
        testMode: true,
        simulated: true,
        sentAt: new Date().toISOString()
      };
    }
  }

  // A reference that never resolved is still a non-empty string, so it would
  // slip past the emptiness check below and reach nodemailer as a literal
  // hostname. Catch it here and name the key that needs setting.
  const unresolved = [];
  for (const [label, value] of Object.entries({ Host: host, User: user, Password: pass, To: to, From: from })) {
    for (const ref of findUnresolved(value)) unresolved.push(`${ref} (used as ${label})`);
  }
  if (unresolved.length) {
    const keys = [...new Set(unresolved.map((u) => u.split('.').pop().split(' ')[0]))];
    throw new Error(
      `Email node: unresolved reference(s) — ${unresolved.join(', ')}. ` +
      `Add ${keys.join(', ')} in the Secrets Vault, enable Sandbox Test Mode, or replace the placeholder with a literal value ` +
      `(Gmail: host smtp.gmail.com, port 465).`
    );
  }

  if (!to) throw new Error('Email node: "To" recipient is required.');
  if (!host || !user || !pass) {
    throw new Error('Email node: SMTP host/user/password missing — add them to the Secrets vault (SMTP_HOST, SMTP_USER, SMTP_PASS).');
  }

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465, // 465 = implicit TLS; 587 = STARTTLS
    auth: { user, pass }
  });

  const info = await transporter.sendMail({
    from,
    to,
    subject,
    ...(isHtml ? { html: body } : { text: body })
  });

  return {
    messageId: info.messageId,
    accepted: info.accepted || [],
    rejected: info.rejected || [],
    to,
    subject,
    // Present for test/dev SMTP (e.g. Ethereal); null for real providers
    previewUrl: nodemailer.getTestMessageUrl ? nodemailer.getTestMessageUrl(info) || null : null,
    sentAt: new Date().toISOString()
  };
}
