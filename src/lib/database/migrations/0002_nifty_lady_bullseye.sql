CREATE TABLE "guest_list" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"email" text,
	"status" text DEFAULT 'maybe' NOT NULL,
	"category" text DEFAULT 'friends' NOT NULL,
	"side" text DEFAULT 'both' NOT NULL,
	"notes" text,
	"plus_one" boolean DEFAULT false NOT NULL,
	"invitation_sent" boolean DEFAULT false NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
