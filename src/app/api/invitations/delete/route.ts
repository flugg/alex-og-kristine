import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/database/db';
import { invitation } from '@/lib/database/schemas';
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

    await db.delete(invitation).where(eq(invitation.id, id));

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Kunne ikke slette invitasjon' },
      { status: 500 },
    );
  }
}
