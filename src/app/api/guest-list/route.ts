import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/database/db';
import { guestList } from '@/lib/database/schemas';
import { auth } from '@/lib/auth/auth';
import { headers } from 'next/headers';
import { randomBytes } from 'crypto';
import { eq } from 'drizzle-orm';

// GET - List all guests
export async function GET(request: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session?.user || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Ingen tilgang' }, { status: 401 });
    }

    const guests = await db.select().from(guestList).orderBy(guestList.createdAt);

    return NextResponse.json({ guests });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Kunne ikke hente gjester' },
      { status: 500 }
    );
  }
}

// POST - Create a new guest
export async function POST(request: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session?.user || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Ingen tilgang' }, { status: 401 });
    }

    const body = await request.json();
    const { name, email, status, category, side, notes, plusOne } = body;

    if (!name) {
      return NextResponse.json({ error: 'Navn er påkrevd' }, { status: 400 });
    }

    const [newGuest] = await db
      .insert(guestList)
      .values({
        id: randomBytes(16).toString('hex'),
        name,
        email: email || null,
        status: status || 'maybe',
        category: category || 'friends',
        side: side || 'both',
        notes: notes || null,
        plusOne: plusOne || false,
      })
      .returning();

    return NextResponse.json({ guest: newGuest });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Kunne ikke opprette gjest' },
      { status: 500 }
    );
  }
}

// PATCH - Update a guest
export async function PATCH(request: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session?.user || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Ingen tilgang' }, { status: 401 });
    }

    const body = await request.json();
    const { id, ...updates } = body;

    if (!id) {
      return NextResponse.json({ error: 'Gjeste-ID er påkrevd' }, { status: 400 });
    }

    const [updatedGuest] = await db
      .update(guestList)
      .set(updates)
      .where(eq(guestList.id, id))
      .returning();

    return NextResponse.json({ guest: updatedGuest });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Kunne ikke oppdatere gjest' },
      { status: 500 }
    );
  }
}

// DELETE - Delete a guest
export async function DELETE(request: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session?.user || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Ingen tilgang' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Gjeste-ID er påkrevd' }, { status: 400 });
    }

    await db.delete(guestList).where(eq(guestList.id, id));

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Kunne ikke slette gjest' },
      { status: 500 }
    );
  }
}
