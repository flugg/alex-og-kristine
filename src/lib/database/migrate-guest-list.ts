import { db } from './db';
import { sql } from 'drizzle-orm';

export async function migrateGuestList() {
  console.log('Starting guest_list migration...');

  try {
    // Add invitation tracking fields
    await db.execute(sql`ALTER TABLE guest_list ADD COLUMN IF NOT EXISTS invitation_token TEXT UNIQUE`);
    await db.execute(sql`ALTER TABLE guest_list ADD COLUMN IF NOT EXISTS invitation_sent_at TIMESTAMP`);
    await db.execute(sql`ALTER TABLE guest_list ADD COLUMN IF NOT EXISTS invitation_expires_at TIMESTAMP`);

    // Add registration tracking fields
    await db.execute(sql`ALTER TABLE guest_list ADD COLUMN IF NOT EXISTS user_id TEXT REFERENCES "user"(id) ON DELETE SET NULL`);
    await db.execute(sql`ALTER TABLE guest_list ADD COLUMN IF NOT EXISTS registered_at TIMESTAMP`);

    // Add RSVP tracking fields
    await db.execute(sql`ALTER TABLE guest_list ADD COLUMN IF NOT EXISTS rsvp_status TEXT`);
    await db.execute(sql`ALTER TABLE guest_list ADD COLUMN IF NOT EXISTS rsvp_at TIMESTAMP`);
    await db.execute(sql`ALTER TABLE guest_list ADD COLUMN IF NOT EXISTS dietary_restrictions TEXT`);
    await db.execute(sql`ALTER TABLE guest_list ADD COLUMN IF NOT EXISTS plus_one_name TEXT`);

    // Make email unique if not already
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

    // Drop old invitation_sent boolean column
    await db.execute(sql`ALTER TABLE guest_list DROP COLUMN IF EXISTS invitation_sent`);

    // Create indexes
    await db.execute(sql`CREATE INDEX IF NOT EXISTS idx_guest_list_user_id ON guest_list(user_id)`);
    await db.execute(sql`CREATE INDEX IF NOT EXISTS idx_guest_list_invitation_token ON guest_list(invitation_token)`);

    console.log('Migration completed successfully!');
  } catch (error) {
    console.error('Migration failed:', error);
    throw error;
  }
}

// Run migration if called directly
if (require.main === module) {
  migrateGuestList()
    .then(() => {
      console.log('Done!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Error:', error);
      process.exit(1);
    });
}
