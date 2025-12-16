import { NextRequest, NextResponse } from 'next/server';
import { markInvitationAsUsed, validateInvitation } from '@/lib/invitations/validate-invitation';
import { auth } from '@/lib/auth/auth';
import { headers } from 'next/headers';

export async function POST(request: NextRequest) {
  try {
    const { token } = await request.json();

    if (!token) {
      return NextResponse.json(
        { error: 'Ingen token oppgitt' },
        { status: 400 }
      );
    }

    const validation = await validateInvitation(token);

    if (!validation.valid) {
      return NextResponse.json(
        { error: validation.error },
        { status: 400 }
      );
    }

    const session = await auth.api.getSession({
      headers: await headers(),
    });

    // User must be authenticated to mark invitation as used
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Du må være innlogget for å fullføre registreringen' },
        { status: 401 }
      );
    }

    // Verify the email matches
    if (validation.email !== session.user.email) {
      return NextResponse.json(
        { error: 'Denne invitasjonen tilhører en annen e-postadresse' },
        { status: 403 }
      );
    }

    await markInvitationAsUsed(token, session.user.id);
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      { error: 'Kunne ikke markere invitasjon som brukt' },
      { status: 500 }
    );
  }
}
