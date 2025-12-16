import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/database/db';
import { user } from '@/lib/database/schemas';
import { auth } from '@/lib/auth/auth';
import { headers } from 'next/headers';
import { eq } from 'drizzle-orm';

export async function POST(request: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session?.user || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Ingen tilgang' }, { status: 401 });
    }

    const { id } = await request.json();

    if (!id) {
      return NextResponse.json({ error: 'Bruker-ID er påkrevd' }, { status: 400 });
    }

    // Prevent deleting admin users
    const [userToDelete] = await db
      .select()
      .from(user)
      .where(eq(user.id, id))
      .limit(1);

    if (!userToDelete) {
      return NextResponse.json({ error: 'Bruker ikke funnet' }, { status: 404 });
    }

    if (userToDelete.role === 'admin') {
      return NextResponse.json(
        { error: 'Kan ikke slette admin-brukere' },
        { status: 403 }
      );
    }

    await db.delete(user).where(eq(user.id, id));

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Kunne ikke slette bruker' },
      { status: 500 }
    );
  }
}
