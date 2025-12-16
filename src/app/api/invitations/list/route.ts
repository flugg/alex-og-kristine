import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/database/db';
import { invitation } from '@/lib/database/schemas';
import { auth } from '@/lib/auth/auth';
import { headers } from 'next/headers';
import { desc, eq } from 'drizzle-orm';

export async function GET(request: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session?.user || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Ingen tilgang' }, { status: 401 });
    }

    // Only return unused invitations
    const invitations = await db
      .select()
      .from(invitation)
      .where(eq(invitation.used, false))
      .orderBy(desc(invitation.createdAt));

    return NextResponse.json({ invitations });
  } catch (error) {
    return NextResponse.json({ error: 'Kunne ikke hente invitasjoner' }, { status: 500 });
  }
}
