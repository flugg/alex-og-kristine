import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/database/db';
import { guestList } from '@/lib/database/schemas';
import { auth } from '@/lib/auth/auth';
import { headers } from 'next/headers';
import { eq, and, isNull } from 'drizzle-orm';
import { randomBytes } from 'crypto';
import { sendInvitationEmail } from '@/lib/email/send-invitation-email';

export async function POST(request: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session?.user || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Ingen tilgang' }, { status: 401 });
    }

    const { guestIds } = await request.json();

    if (!guestIds || !Array.isArray(guestIds) || guestIds.length === 0) {
      // If no specific IDs provided, send to all guests marked "will_invite" who haven't been invited yet
      const guests = await db
        .select()
        .from(guestList)
        .where(
          and(
            eq(guestList.status, 'will_invite'),
            isNull(guestList.invitationSentAt),
            isNull(guestList.userId)
          )
        );

      const results = {
        sent: 0,
        skipped: 0,
        errors: [] as string[],
      };

      for (const guest of guests) {
        try {
          if (!guest.email) {
            results.skipped++;
            continue;
          }

          const token = randomBytes(32).toString('hex');
          const expiresAt = new Date();
          expiresAt.setDate(expiresAt.getDate() + 30);

          await db
            .update(guestList)
            .set({
              invitationToken: token,
              invitationSentAt: new Date(),
              invitationExpiresAt: expiresAt,
            })
            .where(eq(guestList.id, guest.id));

          await sendInvitationEmail(guest.name, guest.email, token);
          results.sent++;
        } catch (error: any) {
          results.errors.push(`${guest.name}: ${error.message}`);
        }
      }

      return NextResponse.json({ success: true, results });
    }

    // Send to specific guest IDs
    const results = {
      sent: 0,
      skipped: 0,
      errors: [] as string[],
    };

    for (const guestId of guestIds) {
      try {
        const [guest] = await db
          .select()
          .from(guestList)
          .where(eq(guestList.id, guestId))
          .limit(1);

        if (!guest || !guest.email || guest.userId) {
          results.skipped++;
          continue;
        }

        const token = guest.invitationToken || randomBytes(32).toString('hex');
        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + 30);

        await db
          .update(guestList)
          .set({
            invitationToken: token,
            invitationSentAt: new Date(),
            invitationExpiresAt: expiresAt,
          })
          .where(eq(guestList.id, guestId));

        await sendInvitationEmail(guest.name, guest.email, token);
        results.sent++;
      } catch (error: any) {
        results.errors.push(`Guest ${guestId}: ${error.message}`);
      }
    }

    return NextResponse.json({ success: true, results });
  } catch (error: any) {
    console.error('Bulk send error:', error);
    return NextResponse.json(
      { error: error.message || 'Kunne ikke sende invitasjoner' },
      { status: 500 }
    );
  }
}
