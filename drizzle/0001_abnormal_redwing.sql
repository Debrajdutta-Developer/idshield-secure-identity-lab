CREATE TABLE `audit_logs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`actorRole` varchar(32) NOT NULL,
	`action` varchar(120) NOT NULL,
	`resource` varchar(120) NOT NULL,
	`detail` text NOT NULL,
	`prevHash` varchar(64),
	`eventHash` varchar(64) NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `audit_logs_id` PRIMARY KEY(`id`),
	CONSTRAINT `audit_logs_eventHash_unique` UNIQUE(`eventHash`)
);
--> statement-breakpoint
CREATE TABLE `auth_events` (
	`id` int AUTO_INCREMENT NOT NULL,
	`identityId` int,
	`outcome` enum('allow','step_up','deny') NOT NULL,
	`riskScore` int NOT NULL,
	`reason` text NOT NULL,
	`sourceIpHash` varchar(64) NOT NULL,
	`occurredAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `auth_events_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `identity_records` (
	`id` int AUTO_INCREMENT NOT NULL,
	`identifierHash` varchar(64) NOT NULL,
	`identifierLast4` varchar(4) NOT NULL,
	`encryptedProfile` text NOT NULL,
	`status` enum('active','locked','review') NOT NULL DEFAULT 'active',
	`mfaEnabled` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `identity_records_id` PRIMARY KEY(`id`),
	CONSTRAINT `identity_records_identifierHash_unique` UNIQUE(`identifierHash`)
);
--> statement-breakpoint
CREATE TABLE `security_findings` (
	`id` int AUTO_INCREMENT NOT NULL,
	`findingKey` varchar(64) NOT NULL,
	`title` varchar(160) NOT NULL,
	`severity` enum('critical','high','medium','low') NOT NULL,
	`status` enum('pass','review','fail') NOT NULL,
	`remediation` text NOT NULL,
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `security_findings_id` PRIMARY KEY(`id`),
	CONSTRAINT `security_findings_findingKey_unique` UNIQUE(`findingKey`)
);
