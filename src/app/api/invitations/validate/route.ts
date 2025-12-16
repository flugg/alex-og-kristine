import { NextRequest, NextResponse } from 'next/server';
import { validateInvitation } from '@/lib/invitations/validate-invitation';

export async function POST(request: NextRequest) {
  try {
    const { token } = await request.json();

    if (!token) {
      return NextResponse.json(
        { valid: false, error: 'Ingen token oppgitt' },
        { status: 400 }
      );
    }

    const result = await validateInvitation(token);
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { valid: false, error: 'Kunne ikke validere invitasjon' },
      { status: 500 }
    );
  }
}
