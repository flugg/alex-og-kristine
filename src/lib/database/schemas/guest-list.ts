import { pgTable, text, timestamp, boolean } from 'drizzle-orm/pg-core';
import { user } from './user';

export const guestList = pgTable('guest_list', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').unique(),

  // Planning
  status: text('status').notNull().default('maybe'), // 'will_invite', 'maybe', 'not_inviting'
  category: text('category').notNull().default('friends'), // 'family', 'friends', 'work', 'other'
  side: text('side').notNull().default('both'), // 'bride', 'groom', 'both'
  notes: text('notes'),
  plusOne: boolean('plus_one').default(false).notNull(),

  // Invitation tracking
  invitationToken: text('invitation_token').unique(),
  invitationSentAt: timestamp('invitation_sent_at'),
  invitationExpiresAt: timestamp('invitation_expires_at'),

  // Registration tracking
  userId: text('user_id').references(() => user.id, { onDelete: 'set null' }),
  registeredAt: timestamp('registered_at'),

  // RSVP tracking
  rsvpStatus: text('rsvp_status'), // 'yes', 'no', 'maybe', null
  rsvpAt: timestamp('rsvp_at'),
  dietaryRestrictions: text('dietary_restrictions'),
  plusOneName: text('plus_one_name'),

  createdAt: timestamp('created_at').defaultNow().notNull(),
});
