import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/database/db';
import { guestList } from '@/lib/database/schemas';
import { auth } from '@/lib/auth/auth';
import { headers } from 'next/headers';
import { eq } from 'drizzle-orm';

// GET - Get current user's RSVP status
export async function GET(request: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session?.user) {
      return NextResponse.json({ error: 'Ikke autentisert' }, { status: 401 });
    }

    const [guest] = await db
      .select()
      .from(guestList)
      .where(eq(guestList.userId, session.user.id))
      .limit(1);

    if (!guest) {
      return NextResponse.json({ error: 'Gjest ikke funnet' }, { status: 404 });
    }

    return NextResponse.json({ guest });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Kunne ikke hente RSVP-status' },
      { status: 500 }
    );
  }
}

// POST - Submit or update RSVP
export async function POST(request: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session?.user) {
      return NextResponse.json({ error: 'Ikke autentisert' }, { status: 401 });
    }

    const { rsvpStatus, dietaryRestrictions, plusOneName } = await request.json();

    if (!rsvpStatus || !['yes', 'no', 'maybe'].includes(rsvpStatus)) {
      return NextResponse.json({ error: 'Ugyldig RSVP-status' }, { status: 400 });
    }

    // Find guest by user ID
    const [guest] = await db
      .select()
      .from(guestList)
      .where(eq(guestList.userId, session.user.id))
      .limit(1);

    if (!guest) {
      return NextResponse.json({ error: 'Gjest ikke funnet' }, { status: 404 });
    }

    // Update RSVP
    const [updatedGuest] = await db
      .update(guestList)
      .set({
        rsvpStatus,
        rsvpAt: new Date(),
        dietaryRestrictions: dietaryRestrictions || null,
        plusOneName: plusOneName || null,
      })
      .where(eq(guestList.id, guest.id))
      .returning();

    return NextResponse.json({ success: true, guest: updatedGuest });
  } catch (error: any) {
    console.error('RSVP submission error:', error);
    return NextResponse.json(
      { error: error.message || 'Kunne ikke lagre RSVP' },
      { status: 500 }
    );
  }
}
