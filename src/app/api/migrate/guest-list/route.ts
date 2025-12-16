import { NextResponse } from 'next/server';
import { db } from '@/lib/database/db';
import { sql } from 'drizzle-orm';

export async function POST() {
  try {
    console.log('Starting guest_list migration...');

    // Add invitation tracking fields
    await db.execute(sql`ALTER TABLE guest_list ADD COLUMN IF NOT EXISTS invitation_token TEXT`);
    await db.execute(sql`ALTER TABLE guest_list ADD COLUMN IF NOT EXISTS invitation_sent_at TIMESTAMP`);
    await db.execute(sql`ALTER TABLE guest_list ADD COLUMN IF NOT EXISTS invitation_expires_at TIMESTAMP`);

    // Add registration tracking fields
    await db.execute(sql`ALTER TABLE guest_list ADD COLUMN IF NOT EXISTS user_id TEXT`);
    await db.execute(sql`ALTER TABLE guest_list ADD COLUMN IF NOT EXISTS registered_at TIMESTAMP`);

    // Add RSVP tracking fields
    await db.execute(sql`ALTER TABLE guest_list ADD COLUMN IF NOT EXISTS rsvp_status TEXT`);
    await db.execute(sql`ALTER TABLE guest_list ADD COLUMN IF NOT EXISTS rsvp_at TIMESTAMP`);
    await db.execute(sql`ALTER TABLE guest_list ADD COLUMN IF NOT EXISTS dietary_restrictions TEXT`);
    await db.execute(sql`ALTER TABLE guest_list ADD COLUMN IF NOT EXISTS plus_one_name TEXT`);

    // Add constraints in separate statements
    await db.execute(sql`
      DO $$
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM pg_constraint WHERE conname = 'guest_list_invitation_token_unique'
        ) THEN
          ALTER TABLE guest_list ADD CONSTRAINT guest_list_invitation_token_unique UNIQUE (invitation_token);
        END IF;
      END $$
    `);

    await db.execute(sql`
      DO $$
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM pg_constraint WHERE conname = 'guest_list_email_unique'
        ) THEN
          ALTER TABLE guest_list ADD CONSTRAINT guest_list_email_unique UNIQUE (email);
        END IF;
      END $$
    `);

    await db.execute(sql`
      DO $$
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM pg_constraint WHERE conname = 'guest_list_user_id_fkey'
        ) THEN
          ALTER TABLE guest_list ADD CONSTRAINT guest_list_user_id_fkey
            FOREIGN KEY (user_id) REFERENCES "user"(id) ON DELETE SET NULL;
        END IF;
      END $$
    `);

    // Drop old invitation_sent boolean column
    await db.execute(sql`ALTER TABLE guest_list DROP COLUMN IF EXISTS invitation_sent`);

    // Create indexes
    await db.execute(sql`CREATE INDEX IF NOT EXISTS idx_guest_list_user_id ON guest_list(user_id)`);
    await db.execute(sql`CREATE INDEX IF NOT EXISTS idx_guest_list_invitation_token ON guest_list(invitation_token)`);

    console.log('Migration completed successfully!');

    return NextResponse.json({
      success: true,
      message: 'Guest list migration completed successfully'
    });
  } catch (error: any) {
    console.error('Migration failed:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
