import nodemailer from 'nodemailer';
import { env } from '../config/env.js';

let cachedTransporter: nodemailer.Transporter | null = null;

function getTransporter(): nodemailer.Transporter | null {
  if (!env.smtpHost || !env.smtpUser || !env.smtpPass) {
    return null;
  }
  if (!cachedTransporter) {
    cachedTransporter = nodemailer.createTransport({
      host: env.smtpHost,
      port: env.smtpPort,
      secure: env.smtpSecure,
      auth: {
        user: env.smtpUser,
        pass: env.smtpPass,
      },
    });
  }
  return cachedTransporter;
}

export async function sendPasswordResetEmail(
  toEmail: string,
  fullName: string,
  rawToken: string
): Promise<{ delivered: boolean }> {
  const resetUrl = `${env.appUrl.replace(/\/$/, '')}/reset-password/${encodeURIComponent(rawToken)}`;
  const transporter = getTransporter();

  if (!transporter) {
    if (!env.isProduction && !env.isTest) {
      console.log(
        `[DEV PASSWORD RESET] SMTP not configured. Reset link for ${toEmail}: ${resetUrl}`
      );
    }
    return { delivered: false };
  }

  await transporter.sendMail({
    from: env.smtpFrom,
    to: toEmail,
    subject: 'Reset your CodeEasy password',
    text: [
      `Hi ${fullName},`,
      '',
      'We received a request to reset your CodeEasy password.',
      `Open this link within 1 hour to choose a new password: ${resetUrl}`,
      '',
      'If you did not request this, you can safely ignore this email.',
    ].join('\n'),
    html: `
      <div style="font-family: Inter, Arial, sans-serif; max-width: 520px; margin: 0 auto; background: #0B1020; color: #F9FAFB; padding: 32px; border-radius: 16px;">
        <h2 style="margin: 0 0 12px; color: #3B82F6;">CodeEasy Password Reset</h2>
        <p style="color: #D1D5DB; line-height: 1.6;">Hi ${escapeHtml(fullName)},</p>
        <p style="color: #D1D5DB; line-height: 1.6;">We received a request to reset your password. Click the button below within <strong>1 hour</strong> to create a new password.</p>
        <p style="margin: 24px 0;">
          <a href="${escapeHtml(resetUrl)}" style="display: inline-block; background: linear-gradient(135deg, #3B82F6, #8B5CF6); color: #FFFFFF; text-decoration: none; padding: 12px 24px; border-radius: 10px; font-weight: 600;">Reset Password</a>
        </p>
        <p style="color: #9CA3AF; font-size: 13px;">If you did not request this reset, you can safely ignore this message.</p>
      </div>
    `,
  });

  return { delivered: true };
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
