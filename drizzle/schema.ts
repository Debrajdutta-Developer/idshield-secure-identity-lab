import { boolean, int, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  teamRole: varchar("teamRole", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

/** Synthetic identity records: store only a one-way identifier hash and encrypted profile blob. */
export const identityRecords = mysqlTable("identity_records", {
  id: int("id").autoincrement().primaryKey(),
  tenantId: varchar("tenantId", { length: 64 }).default("demo-tenant").notNull(),
  identifierHash: varchar("identifierHash", { length: 64 }).notNull().unique(),
  identifierLast4: varchar("identifierLast4", { length: 4 }).notNull(),
  encryptedProfile: text("encryptedProfile").notNull(),
  status: mysqlEnum("status", ["active", "locked", "review"]).default("active").notNull(),
  mfaEnabled: boolean("mfaEnabled").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const authEvents = mysqlTable("auth_events", {
  id: int("id").autoincrement().primaryKey(),
  tenantId: varchar("tenantId", { length: 64 }).default("demo-tenant").notNull(),
  identityId: int("identityId"),
  outcome: mysqlEnum("outcome", ["allow", "step_up", "deny"]).notNull(),
  riskScore: int("riskScore").notNull(),
  reason: text("reason").notNull(),
  sourceIpHash: varchar("sourceIpHash", { length: 64 }).notNull(),
  occurredAt: timestamp("occurredAt").defaultNow().notNull(),
});

/** Append-only events can be verified by recomputing eventHash from prevHash + payload. */
export const auditLogs = mysqlTable("audit_logs", {
  id: int("id").autoincrement().primaryKey(),
  tenantId: varchar("tenantId", { length: 64 }).default("demo-tenant").notNull(),
  actorUserId: int("actorUserId"),
  actorRole: varchar("actorRole", { length: 32 }).notNull(),
  action: varchar("action", { length: 120 }).notNull(),
  resource: varchar("resource", { length: 120 }).notNull(),
  detail: text("detail").notNull(),
  prevHash: varchar("prevHash", { length: 64 }),
  eventHash: varchar("eventHash", { length: 64 }).notNull().unique(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const securityFindings = mysqlTable("security_findings", {
  id: int("id").autoincrement().primaryKey(),
  tenantId: varchar("tenantId", { length: 64 }).default("demo-tenant").notNull(),
  findingKey: varchar("findingKey", { length: 64 }).notNull().unique(),
  title: varchar("title", { length: 160 }).notNull(),
  severity: mysqlEnum("severity", ["critical", "high", "medium", "low"]).notNull(),
  status: mysqlEnum("status", ["pass", "review", "fail"]).notNull(),
  remediation: text("remediation").notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;
export type IdentityRecord = typeof identityRecords.$inferSelect;
export type AuthEvent = typeof authEvents.$inferSelect;
export type AuditLog = typeof auditLogs.$inferSelect;
export type SecurityFinding = typeof securityFindings.$inferSelect;
