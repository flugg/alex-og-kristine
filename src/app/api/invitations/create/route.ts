import { NextRequest, NextResponse } from 'next/server';
import { createInvitation } from '@/lib/invitations/create-invitation';
import { sendInvitationEmail } from '@/lib/email/send-invitation-email';
import { auth } from '@/lib/auth/auth';
import { headers } from 'next/headers';

export async function POST(request: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session?.user || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Ingen tilgang' }, { status: 401 });
    }

    const { name, email } = await request.json();

    if (!name || !email) {
      return NextResponse.json({ error: 'Navn og e-post er påkrevd' }, { status: 400 });
    }

    const invitation = await createInvitation(name, email);
    await sendInvitationEmail(name, email, invitation.token);

    return NextResponse.json({ success: true, invitation });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Kunne ikke opprette invitasjon' },
      { status: 500 },
    );
  }
}
