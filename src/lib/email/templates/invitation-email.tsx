import { Button, Text } from '@react-email/components';
import { BaseEmail } from '../components/base-email';

interface InvitationEmailProps {
  name?: string;
  invitationUrl?: string;
}

export function InvitationEmail({
  name = 'Gjest',
  invitationUrl = 'https://example.com/register?token=abc123',
}: InvitationEmailProps) {
  return (
    <BaseEmail
      preview="Registrer deg til bryllupet"
      heading="Registrer deg til bryllupet"
      footer="Denne invitasjonen utløper om 30 dager. Hvis du har spørsmål, svar på denne e-posten."
    >
      <Text className="text-base text-gray-700 leading-relaxed mt-0 mb-6">
        Hei {name}! Du er invitert til bryllupet vårt. Vennligst registrer deg ved å klikke på
        knappen nedenfor.
      </Text>
      <Button
        className="bg-blue-600 rounded-lg text-white text-base font-semibold no-underline text-center block py-3 px-5 mb-6"
        href={invitationUrl}
      >
        Registrer deg
      </Button>
    </BaseEmail>
  );
}

InvitationEmail.PreviewProps = {
  invitationUrl: 'https://example.com/register?token=abc123',
} as InvitationEmailProps;

export default InvitationEmail;
