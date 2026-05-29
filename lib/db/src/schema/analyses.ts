import { pgTable, serial, integer, text, timestamp, jsonb, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";

export const riskLevelEnum = pgEnum("risk_level", ["LOW", "MEDIUM", "HIGH"]);

export const analysesTable = pgTable("analyses", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => usersTable.id, { onDelete: "cascade" }),
  cropName: text("crop_name").notNull(),
  diseaseName: text("disease_name").notNull(),
  severity: integer("severity").notNull(),
  confidence: integer("confidence").notNull(),
  prediction: text("prediction").notNull(),
  riskLevel: riskLevelEnum("risk_level").notNull(),
  imageUrl: text("image_url").notNull(),
  weatherData: jsonb("weather_data"),
  recommendations: jsonb("recommendations").notNull().$type<string[]>(),
  symptoms: jsonb("symptoms").notNull().$type<string[]>(),
  causes: jsonb("causes").notNull().$type<string[]>(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertAnalysisSchema = createInsertSchema(analysesTable).omit({
  id: true,
  createdAt: true,
});

export type InsertAnalysis = z.infer<typeof insertAnalysisSchema>;
export type Analysis = typeof analysesTable.$inferSelect;
