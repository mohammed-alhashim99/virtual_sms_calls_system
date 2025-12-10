CREATE TABLE `calls` (
	`id` int AUTO_INCREMENT NOT NULL,
	`virtualNumberId` int NOT NULL,
	`callerId` int,
	`callerName` varchar(255) NOT NULL,
	`callerNumber` varchar(20),
	`callType` enum('incoming','missed','voicemail') NOT NULL DEFAULT 'incoming',
	`duration` int NOT NULL DEFAULT 0,
	`recordingUrl` text,
	`voicemailUrl` text,
	`isFromGovernment` boolean NOT NULL DEFAULT false,
	`callStartedAt` timestamp NOT NULL DEFAULT (now()),
	`callEndedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `calls_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `government_entities` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(255) NOT NULL,
	`nameAr` varchar(255) NOT NULL,
	`code` varchar(50) NOT NULL,
	`apiKey` varchar(128),
	`isActive` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `government_entities_id` PRIMARY KEY(`id`),
	CONSTRAINT `government_entities_code_unique` UNIQUE(`code`)
);
--> statement-breakpoint
CREATE TABLE `messages` (
	`id` int AUTO_INCREMENT NOT NULL,
	`virtualNumberId` int NOT NULL,
	`senderId` int,
	`senderName` varchar(255) NOT NULL,
	`senderNumber` varchar(20),
	`content` text NOT NULL,
	`isRead` boolean NOT NULL DEFAULT false,
	`isImportant` boolean NOT NULL DEFAULT false,
	`isFromGovernment` boolean NOT NULL DEFAULT false,
	`receivedAt` timestamp NOT NULL DEFAULT (now()),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `messages_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `notifications` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`type` enum('email','push','sms') NOT NULL,
	`title` varchar(255) NOT NULL,
	`content` text NOT NULL,
	`isRead` boolean NOT NULL DEFAULT false,
	`relatedMessageId` int,
	`relatedCallId` int,
	`sentAt` timestamp NOT NULL DEFAULT (now()),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `notifications_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `otp_codes` (
	`id` int AUTO_INCREMENT NOT NULL,
	`email` varchar(320) NOT NULL,
	`code` varchar(6) NOT NULL,
	`isUsed` boolean NOT NULL DEFAULT false,
	`expiresAt` timestamp NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `otp_codes_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `user_settings` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`emailNotifications` boolean NOT NULL DEFAULT true,
	`smsNotifications` boolean NOT NULL DEFAULT true,
	`callNotifications` boolean NOT NULL DEFAULT true,
	`governmentAlerts` boolean NOT NULL DEFAULT true,
	`language` varchar(10) NOT NULL DEFAULT 'ar',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `user_settings_id` PRIMARY KEY(`id`),
	CONSTRAINT `user_settings_userId_unique` UNIQUE(`userId`)
);
--> statement-breakpoint
CREATE TABLE `virtual_numbers` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`phoneNumber` varchar(20) NOT NULL,
	`countryCode` varchar(5) NOT NULL DEFAULT '+966',
	`isActive` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `virtual_numbers_id` PRIMARY KEY(`id`),
	CONSTRAINT `virtual_numbers_phoneNumber_unique` UNIQUE(`phoneNumber`)
);
--> statement-breakpoint
ALTER TABLE `users` MODIFY COLUMN `role` enum('user','admin','government') NOT NULL DEFAULT 'user';