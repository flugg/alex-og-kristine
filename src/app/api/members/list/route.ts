import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/database/db';
import { user } from '@/lib/database/schemas';
import { auth } from '@/lib/auth/auth';
import { headers } from 'next/headers';

export async function GET(request: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session?.user || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Ingen tilgang' }, { status: 401 });
    }

    const members = await db.select().from(user).orderBy(user.createdAt);

    return NextResponse.json({ members });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Kunne ikke hente medlemmer' },
      { status: 500 }
    );
  }
}
