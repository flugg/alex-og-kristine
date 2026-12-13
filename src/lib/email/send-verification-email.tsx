import { Resend } from 'resend';
import { render } from '@react-email/render';
import { VerificationEmail } from './templates/verification-email';

const getResend = () => new Resend(process.env.RESEND_API_KEY);

export async function sendVerificationEmail(email: string, url: string) {
  const html = await render(<VerificationEmail verificationUrl={url} />);

  await getResend().emails.send({
    from: 'noreply@flugg.dev',
    to: email,
    subject: 'Bekreft din e-postadresse',
    html,
  });
}
