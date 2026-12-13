import { Resend } from 'resend';
import { render } from '@react-email/render';
import { InvitationEmail } from '@/lib/email/templates/invitation-email';

const getResend = () => new Resend(process.env.RESEND_API_KEY);

export async function sendInvitationEmail(name: string, email: string, token: string) {
  const invitationUrl = `${process.env.BETTER_AUTH_URL}/register?token=${token}`;
  const html = await render(<InvitationEmail name={name} invitationUrl={invitationUrl} />);
  const text = await render(<InvitationEmail name={name} invitationUrl={invitationUrl} />, {
    plainText: true,
  });

  return await getResend().emails.send({
    from: 'Alex & Kristine <noreply@flugg.dev>',
    replyTo: 'flugged@gmail.com',
    to: email,
    subject: 'Velkommen til vårt bryllup',
    html,
    text,
  });
}
