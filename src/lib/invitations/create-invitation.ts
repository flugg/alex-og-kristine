import { db } from '@/lib/database/db';
import { invitation } from '@/lib/database/schemas';
import { randomBytes } from 'crypto';

export async function createInvitation(name: string, email: string) {
  const token = randomBytes(32).toString('hex');
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 30);

  const [newInvitation] = await db
    .insert(invitation)
    .values({
      id: randomBytes(16).toString('hex'),
      name,
      email,
      token,
      expiresAt,
    })
    .returning();

  return newInvitation;
}
