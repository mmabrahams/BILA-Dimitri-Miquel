import { pgTable, text, serial, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

// === TABLE DEFINITIONS ===

export const weeks = pgTable("weeks", {
  id: serial("id").primaryKey(),
  weekNumber: integer("week_number").notNull().unique(), // e.g. 1, 2, 3...
  startDate: timestamp("start_date").defaultNow(),
  isCompleted: boolean("is_completed").default(false),
});

export const meetings = pgTable("meetings", {
  id: serial("id").primaryKey(),
  weekId: integer("week_id").notNull(),
  type: text("type").notNull(), // 'START' or 'END'
  date: timestamp("date").notNull(),
  status: text("status").default(''), // Status & voortgang

  // Week Start specific fields
  weeklyPlanSummary: text("weekly_plan_summary").default(''),

  // Week End specific fields
  reviewSuccess: text("review_success").default(''), // Resultaat deze week
  reviewObstacles: text("review_obstacles").default(''), // Obstakels
  nextWeekActions: text("next_week_actions").default(''), // Actiepunten volgende week
});

export const qaItems = pgTable("qa_items", {
  id: serial("id").primaryKey(),
  meetingId: integer("meeting_id").notNull(),
  type: text("type").notNull(), // 'SUPERVISOR' (questions from supervisor) or 'ME' (my questions)
  question: text("question").notNull(),
  answer: text("answer").default(''),
});

export const tasks = pgTable("tasks", {
  id: serial("id").primaryKey(),
  meetingId: integer("meeting_id").notNull(), // Primarily for Week Start meetings
  title: text("title").notNull(),
  priority: text("priority").default('medium'), // 'low', 'medium', 'high'
  done: boolean("done").default(false),
});

// === RELATIONS ===

export const weeksRelations = relations(weeks, ({ many }) => ({
  meetings: many(meetings),
}));

export const meetingsRelations = relations(meetings, ({ one, many }) => ({
  week: one(weeks, {
    fields: [meetings.weekId],
    references: [weeks.id],
  }),
  qaItems: many(qaItems),
  tasks: many(tasks),
}));

export const qaItemsRelations = relations(qaItems, ({ one }) => ({
  meeting: one(meetings, {
    fields: [qaItems.meetingId],
    references: [meetings.id],
  }),
}));

export const tasksRelations = relations(tasks, ({ one }) => ({
  meeting: one(meetings, {
    fields: [tasks.meetingId],
    references: [meetings.id],
  }),
}));

// === ZOD SCHEMAS ===

export const insertWeekSchema = createInsertSchema(weeks).omit({ id: true, startDate: true });
export const insertMeetingSchema = createInsertSchema(meetings).omit({ id: true });
export const insertQaItemSchema = createInsertSchema(qaItems).omit({ id: true });
export const insertTaskSchema = createInsertSchema(tasks).omit({ id: true });

// === EXPLICIT TYPES ===

export type Week = typeof weeks.$inferSelect;
export type Meeting = typeof meetings.$inferSelect;
export type QaItem = typeof qaItems.$inferSelect;
export type Task = typeof tasks.$inferSelect;

export type InsertWeek = z.infer<typeof insertWeekSchema>;
export type InsertMeeting = z.infer<typeof insertMeetingSchema>;
export type InsertQaItem = z.infer<typeof insertQaItemSchema>;
export type InsertTask = z.infer<typeof insertTaskSchema>;

// Full meeting with nested data for frontend convenience
export type MeetingWithDetails = Meeting & {
  qaItems: QaItem[];
  tasks: Task[];
};

export type WeekWithMeetings = Week & {
  meetings: (Meeting & { tasks: Task[] })[];
};
