import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/database/db';
import { guestList } from '@/lib/database/schemas';
import { auth } from '@/lib/auth/auth';
import { headers } from 'next/headers';
import { eq } from 'drizzle-orm';
import { randomBytes } from 'crypto';
import { sendInvitationEmail } from '@/lib/email/send-invitation-email';

export async function POST(request: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session?.user || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Ingen tilgang' }, { status: 401 });
    }

    const { guestId } = await request.json();

    if (!guestId) {
      return NextResponse.json({ error: 'Gjeste-ID er påkrevd' }, { status: 400 });
    }

    // Get the guest
    const [guest] = await db
      .select()
      .from(guestList)
      .where(eq(guestList.id, guestId))
      .limit(1);

    if (!guest) {
      return NextResponse.json({ error: 'Gjest ikke funnet' }, { status: 404 });
    }

    if (!guest.email) {
      return NextResponse.json({ error: 'Gjesten har ingen e-postadresse' }, { status: 400 });
    }

    if (guest.userId) {
      return NextResponse.json({ error: 'Gjesten har allerede registrert seg' }, { status: 400 });
    }

    // Generate invitation token if not exists, or reuse existing one
    const token = guest.invitationToken || randomBytes(32).toString('hex');
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 30); // 30 days from now

    // Update guest with invitation details
    await db
      .update(guestList)
      .set({
        invitationToken: token,
        invitationSentAt: new Date(),
        invitationExpiresAt: expiresAt,
      })
      .where(eq(guestList.id, guestId));

    // Send the email
    await sendInvitationEmail(guest.name, guest.email, token);

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Send invitation error:', error);
    return NextResponse.json(
      { error: error.message || 'Kunne ikke sende invitasjon' },
      { status: 500 }
    );
  }
}
