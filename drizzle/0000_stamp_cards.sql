CREATE TABLE cards (id TEXT PRIMARY KEY NOT NULL, created_at INTEGER NOT NULL);
--> statement-breakpoint
CREATE TABLE stamps (card_id TEXT NOT NULL REFERENCES cards(id), booth TEXT NOT NULL, stamped_at INTEGER NOT NULL, PRIMARY KEY (card_id, booth));
--> statement-breakpoint
CREATE TABLE attempts (bucket TEXT PRIMARY KEY NOT NULL, count INTEGER NOT NULL, expires INTEGER NOT NULL);
