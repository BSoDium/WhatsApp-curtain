ALTER TABLE `audit_log` ADD `strike` text;--> statement-breakpoint
ALTER TABLE `blocks` ADD `started_by_audit_log_id` integer;