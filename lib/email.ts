import nodemailer from 'nodemailer';
import QRCode from 'qrcode';

export type MailTransporter = ReturnType<typeof nodemailer.createTransport>;

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function createMailTransporter(pooled = false) {
  const user = process.env.SMTP_EMAIL;
  const pass = process.env.SMTP_APP_PASSWORD;

  if (!user || !pass) return null;

  return nodemailer.createTransport({
    service: 'gmail',
    pool: pooled,
    maxConnections: pooled ? 3 : 1,
    auth: { user, pass },
  });
}

export async function sendQrPassEmail({
  to,
  fullName,
  eventTitle,
  personId,
  passUrl,
  transporter,
}: {
  to: string;
  fullName: string;
  eventTitle: string;
  personId: string;
  passUrl: string;
  transporter?: MailTransporter | null;
}): Promise<boolean> {
  const activeTransporter = transporter ?? createMailTransporter(false);
  if (!activeTransporter) return false;

  const shouldClose = !transporter;

  try {
    const qrBuffer = await QRCode.toBuffer(personId, {
      width: 320,
      margin: 2,
    });

    const safeName = escapeHtml(fullName);
    const safeEvent = escapeHtml(eventTitle);
    const safeFileName = `${fullName.replace(/[^a-z0-9]+/gi, '_')}_AOL_Pass.png`;

    await activeTransporter.sendMail({
      from: `"The Art of Living" <${process.env.SMTP_EMAIL}>`,
      to,
      subject: `Your QR Attendance Pass — ${eventTitle}`,
      text: `Hi ${fullName},\n\nYou are registered for ${eventTitle}!\n\nShow the attached QR pass at the entrance for every session, or open your pass anytime here:\n${passUrl}\n\nWarm regards,\nThe Art of Living`,
      html: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #f5f1ff; padding: 28px 16px;">
          <div style="max-width: 440px; margin: 0 auto; background: #ffffff; border-radius: 20px; overflow: hidden; border: 1px solid #e9d5ff;">
            <div style="background: linear-gradient(125deg, #5b21b6 0%, #7c3aed 40%, #f97316 100%); padding: 24px; text-align: center; color: #ffffff;">
              <p style="margin: 0; font-size: 11px; font-weight: 700; letter-spacing: 2px; text-transform: uppercase; opacity: 0.9;">
                The Art of Living
              </p>
              <h1 style="margin: 8px 0 0; font-size: 20px; font-weight: 700;">
                Your Attendance QR Pass
              </h1>
            </div>

            <div style="padding: 24px; text-align: center; color: #1e1b2e;">
              <p style="margin: 0 0 8px; font-size: 15px;">
                Hi <strong>${safeName}</strong>,
              </p>
              <p style="margin: 0 0 20px; font-size: 14px; color: #475569; line-height: 1.5;">
                You&apos;re registered for <strong>${safeEvent}</strong>. Show this QR code at the entrance for every session.
              </p>

              <div style="display: inline-block; padding: 14px; background: #faf5ff; border: 2px dashed #c4b5fd; border-radius: 16px;">
                <img src="cid:aol-qr-pass" alt="Attendance QR Code" width="220" height="220" style="display: block; border-radius: 8px;" />
              </div>

              <div style="margin-top: 22px;">
                <a href="${passUrl}" style="display: inline-block; background: #f97316; color: #ffffff; text-decoration: none; font-weight: 600; font-size: 14px; padding: 12px 24px; border-radius: 12px;">
                  Open / Download Pass
                </a>
              </div>

              <p style="margin: 18px 0 0; font-size: 12px; color: #94a3b8;">
                Tip: Star this email or save the attached PNG so you can pull it up quickly at check-in.
              </p>
            </div>
          </div>
        </div>
      `,
      attachments: [
        {
          filename: safeFileName,
          content: qrBuffer,
          cid: 'aol-qr-pass',
        },
      ],
    });

    return true;
  } catch (err) {
    console.error(`Failed to send QR pass email to ${to}:`, err);
    return false;
  } finally {
    if (shouldClose) {
      activeTransporter.close();
    }
  }
}