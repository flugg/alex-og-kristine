import { db } from '@/lib/database/db';
import { guestList } from '@/lib/database/schemas';
import { eq } from 'drizzle-orm';

export async function validateInvitation(token: string) {
  const [guest] = await db
    .select()
    .from(guestList)
    .where(eq(guestList.invitationToken, token))
    .limit(1);

  if (!guest) {
    return { valid: false, error: 'Ugyldig invitasjonstoken' };
  }

  if (guest.userId) {
    return { valid: false, error: 'Denne invitasjonen er allerede brukt' };
  }

  if (guest.invitationExpiresAt && new Date() > guest.invitationExpiresAt) {
    return { valid: false, error: 'Denne invitasjonen har utløpt' };
  }

  return { valid: true, name: guest.name, email: guest.email || '', guestId: guest.id };
}

export async function markInvitationAsUsed(token: string, userId: string) {
  await db
    .update(guestList)
    .set({ userId, registeredAt: new Date() })
    .where(eq(guestList.invitationToken, token));
}
