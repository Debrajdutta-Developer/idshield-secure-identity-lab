ALTER TABLE `audit_logs` ADD `tenantId` varchar(64) DEFAULT 'demo-tenant' NOT NULL;--> statement-breakpoint
ALTER TABLE `audit_logs` ADD `actorUserId` int;--> statement-breakpoint
ALTER TABLE `auth_events` ADD `tenantId` varchar(64) DEFAULT 'demo-tenant' NOT NULL;--> statement-breakpoint
ALTER TABLE `identity_records` ADD `tenantId` varchar(64) DEFAULT 'demo-tenant' NOT NULL;--> statement-breakpoint
ALTER TABLE `security_findings` ADD `tenantId` varchar(64) DEFAULT 'demo-tenant' NOT NULL;