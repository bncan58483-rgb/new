import { pgTable, serial, varchar, boolean, integer, timestamp, jsonb, unique } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

// ============================================
// TEAMS TABLE
// ============================================
export const teams = pgTable('teams', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 100 }).notNull().unique(),
  description: varchar('description', { length: 255 }),
  color: varchar('color', { length: 7 }).default('#3B82F6'),
  isActive: boolean('is_active').default(true),
  createdAt: timestamp('created_at').defaultNow(),
});

// ============================================
// MEMBERS TABLE
// ============================================
export const members = pgTable('members', {
  id: serial('id').primaryKey(),
  teamId: integer('team_id').references(() => teams.id).notNull(),
  name: varchar('name', { length: 255 }).notNull(),
  email: varchar('email', { length: 255 }).unique().notNull(),
  rfidUid: varchar('rfid_uid', { length: 64 }).unique(),
  role: varchar('role', { length: 50 }).default('member'),
  isActive: boolean('is_active').default(true),
  lastSeen: timestamp('last_seen'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// ============================================
// DEVICES TABLE
// ============================================
export const devices = pgTable('devices', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 50 }).unique().notNull(),
  type: varchar('type', { length: 20 }).notNull(),
  teamId: integer('team_id').references(() => teams.id).notNull(),
  relayPin: integer('relay_pin').notNull(),
  description: varchar('description', { length: 255 }),
  isActive: boolean('is_active').default(true),
  createdAt: timestamp('created_at').defaultNow(),
});

// ============================================
// DEVICE STATES
// ============================================
export const deviceStates = pgTable('device_states', {
  id: serial('id').primaryKey(),
  deviceId: integer('device_id').references(() => devices.id).notNull().unique(),
  state: boolean('state').default(false),
  source: varchar('source', { length: 20 }).default('auto'),
  lastChangedBy: integer('last_changed_by').references(() => members.id),
  lastChangedAt: timestamp('last_changed_at').defaultNow(),
  autoMode: boolean('auto_mode').default(true),
});

// ============================================
// LAB SESSIONS
// ============================================
export const labSessions = pgTable('lab_sessions', {
  id: serial('id').primaryKey(),
  memberId: integer('member_id').references(() => members.id).notNull(),
  teamId: integer('team_id').references(() => teams.id).notNull(),
  entryTime: timestamp('entry_time').defaultNow().notNull(),
  exitTime: timestamp('exit_time'),
  duration: integer('duration'),
  deviceId: varchar('device_id', { length: 50 }),
  createdAt: timestamp('created_at').defaultNow(),
});

// ============================================
// DEVICE LOGS
// ============================================
export const deviceLogs = pgTable('device_logs', {
  id: serial('id').primaryKey(),
  deviceId: integer('device_id').references(() => devices.id),
  memberId: integer('member_id').references(() => members.id),
  action: varchar('action', { length: 100 }).notNull(),
  source: varchar('source', { length: 20 }).notNull(),
  state: boolean('state'),
  success: boolean('success').default(true),
  metadata: jsonb('metadata'),
  timestamp: timestamp('timestamp').defaultNow(),
});

// ============================================
// SYSTEM HEALTH
// ============================================
export const systemHealth = pgTable('system_health', {
  id: serial('id').primaryKey(),
  deviceId: varchar('device_id', { length: 50 }).unique().notNull(),
  status: varchar('status', { length: 20 }).default('online'),
  lastHeartbeat: timestamp('last_heartbeat').defaultNow(),
  ipAddress: varchar('ip_address', { length: 45 }),
  firmwareVersion: varchar('firmware_version', { length: 20 }),
  metadata: jsonb('metadata'),
  createdAt: timestamp('created_at').defaultNow(),
});

// ============================================
// MANUAL SWITCH STATES
// ============================================
export const switchStates = pgTable('switch_states', {
  id: serial('id').primaryKey(),
  deviceId: integer('device_id').references(() => devices.id).notNull().unique(),
  physicalState: boolean('physical_state'),
  lastSynced: timestamp('last_synced').defaultNow(),
  syncSource: varchar('sync_source', { length: 20 }).default('esp32'),
});

// ============================================
// RELATIONS
// ============================================
export const teamsRelations = relations(teams, ({ many }) => ({
  members: many(members),
  devices: many(devices),
  sessions: many(labSessions),
}));

export const membersRelations = relations(members, ({ one, many }) => ({
  team: one(teams, {
    fields: [members.teamId],
    references: [teams.id],
  }),
  sessions: many(labSessions),
  deviceLogs: many(deviceLogs),
}));

export const devicesRelations = relations(devices, ({ one, many }) => ({
  team: one(teams, {
    fields: [devices.teamId],
    references: [teams.id],
  }),
  state: one(deviceStates, {
    fields: [devices.id],
    references: [deviceStates.deviceId],
  }),
  logs: many(deviceLogs),
  switchState: one(switchStates, {
    fields: [devices.id],
    references: [switchStates.deviceId],
  }),
}));

export const labSessionsRelations = relations(labSessions, ({ one }) => ({
  member: one(members, {
    fields: [labSessions.memberId],
    references: [members.id],
  }),
  team: one(teams, {
    fields: [labSessions.teamId],
    references: [teams.id],
  }),
}));

export const deviceLogsRelations = relations(deviceLogs, ({ one }) => ({
  device: one(devices, {
    fields: [deviceLogs.deviceId],
    references: [devices.id],
  }),
  member: one(members, {
    fields: [deviceLogs.memberId],
    references: [members.id],
  }),
}));

// ============================================
// TYPE EXPORTS
// ============================================
export type Team = typeof teams.$inferSelect;
export type NewTeam = typeof teams.$inferInsert;

export type Member = typeof members.$inferSelect;
export type NewMember = typeof members.$inferInsert;

export type Device = typeof devices.$inferSelect;
export type NewDevice = typeof devices.$inferInsert;

export type DeviceState = typeof deviceStates.$inferSelect;
export type NewDeviceState = typeof deviceStates.$inferInsert;

export type LabSession = typeof labSessions.$inferSelect;
export type NewLabSession = typeof labSessions.$inferInsert;

export type DeviceLog = typeof deviceLogs.$inferSelect;
export type NewDeviceLog = typeof deviceLogs.$inferInsert;

export type SystemHealth = typeof systemHealth.$inferSelect;
export type NewSystemHealth = typeof systemHealth.$inferInsert;

export type SwitchState = typeof switchStates.$inferSelect;
export type NewSwitchState = typeof switchStates.$inferInsert;
