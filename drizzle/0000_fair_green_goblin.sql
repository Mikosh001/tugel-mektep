CREATE TABLE `classrooms` (
	`id` text PRIMARY KEY NOT NULL,
	`version` integer NOT NULL,
	`data` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `sessions` (
	`token_hash` text PRIMARY KEY NOT NULL,
	`classroom` text NOT NULL,
	`role` text NOT NULL,
	FOREIGN KEY (`classroom`) REFERENCES `classrooms`(`id`) ON UPDATE no action ON DELETE no action
);
