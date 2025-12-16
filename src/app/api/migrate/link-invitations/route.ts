import { NextResponse } from 'next/server';
import { db } from '@/lib/database/db';
import { guestList } from '@/lib/database/schemas/guest-list';
import { invitation, user } from '@/lib/database/schemas';
import { eq } from 'drizzle-orm';
import { randomBytes } from 'crypto';

export async function POST() {
  try {
    console.log('Starting data migration...');

    // Step 1: Migrate existing invitations to guest_list
    const invitations = await db.select().from(invitation);
    console.log(`Found ${invitations.length} invitations to migrate`);

    for (const inv of invitations) {
      // Check if guest already exists in guest_list by email
      const [existingGuest] = await db
        .select()
        .from(guestList)
        .where(eq(guestList.email, inv.email))
        .limit(1);

      if (existingGuest) {
        // Update existing guest with invitation data
        await db
          .update(guestList)
          .set({
            invitationToken: inv.token,
            invitationSentAt: inv.createdAt,
            invitationExpiresAt: inv.expiresAt,
          })
          .where(eq(guestList.id, existingGuest.id));

        console.log(`Updated existing guest: ${inv.email}`);
      } else {
        // Create new guest entry
        await db.insert(guestList).values({
          id: randomBytes(16).toString('hex'),
          name: inv.name,
          email: inv.email,
          status: 'will_invite',
          category: 'friends',
          side: 'both',
          plusOne: false,
          invitationToken: inv.token,
          invitationSentAt: inv.createdAt,
          invitationExpiresAt: inv.expiresAt,
        });

        console.log(`Created new guest: ${inv.email}`);
      }
    }

    // Step 2: Link existing registered users to guest_list
    const users = await db.select().from(user).where(eq(user.role, 'guest'));
    console.log(`Found ${users.length} registered users to link`);

    for (const u of users) {
      const [guest] = await db
        .select()
        .from(guestList)
        .where(eq(guestList.email, u.email))
        .limit(1);

      if (guest) {
        await db
          .update(guestList)
          .set({
            userId: u.id,
            registeredAt: u.createdAt,
          })
          .where(eq(guestList.id, guest.id));

        console.log(`Linked user ${u.email} to guest list`);
      } else {
        // User registered but not in guest list - create entry
        await db.insert(guestList).values({
          id: randomBytes(16).toString('hex'),
          name: u.name,
          email: u.email,
          status: 'will_invite',
          category: 'friends',
          side: 'both',
          plusOne: false,
          userId: u.id,
          registeredAt: u.createdAt,
        });

        console.log(`Created guest list entry for registered user: ${u.email}`);
      }
    }

    return NextResponse.json({
      success: true,
      message: `Migration completed. Processed ${invitations.length} invitations and ${users.length} users.`
    });
  } catch (error: any) {
    console.error('Data migration failed:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
