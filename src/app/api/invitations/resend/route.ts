import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/database/db';
import { invitation } from '@/lib/database/schemas';
import { sendInvitationEmail } from '@/lib/email/send-invitation-email';
import { auth } from '@/lib/auth/auth';
import { headers } from 'next/headers';
import { eq } from 'drizzle-orm';

export async function POST(request: NextRequest) {
  try {
    // Check if user is authenticated and is admin
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session?.user || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Ingen tilgang' }, { status: 401 });
    }

    const { id } = await request.json();

    if (!id) {
      return NextResponse.json({ error: 'Invitasjons-ID er påkrevd' }, { status: 400 });
    }

    // Get the invitation
    const [invite] = await db
      .select()
      .from(invitation)
      .where(eq(invitation.id, id))
      .limit(1);

    if (!invite) {
      return NextResponse.json({ error: 'Invitasjon ikke funnet' }, { status: 404 });
    }

    if (invite.used) {
      return NextResponse.json(
        { error: 'Kan ikke sende en brukt invitasjon på nytt' },
        { status: 400 },
      );
    }

    // Resend the email
    await sendInvitationEmail(invite.name, invite.email, invite.token);

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Kunne ikke sende invitasjonen på nytt' },
      { status: 500 },
    );
  }
}
