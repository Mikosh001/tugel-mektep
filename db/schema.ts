import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const classrooms = sqliteTable("classrooms", {
  id: text("id").primaryKey(),
  version: integer("version").notNull(),
  data: text("data").notNull()
});

export const sessions = sqliteTable("sessions", {
  tokenHash: text("token_hash").primaryKey(),
  classroom: text("classroom").notNull().references(() => classrooms.id),
  role: text("role").notNull()
});