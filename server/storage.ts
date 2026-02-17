import { 
  weeks, meetings, qaItems, tasks,
  type Week, type InsertWeek, type WeekWithMeetings,
  type Meeting, type InsertMeeting, type MeetingWithDetails,
  type QaItem, type InsertQaItem,
  type Task, type InsertTask
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, ilike, or } from "drizzle-orm";

export interface IStorage {
  // Weeks
  getWeeks(): Promise<WeekWithMeetings[]>;
  createWeek(week: InsertWeek): Promise<Week>;
  getWeekByNumber(weekNumber: number): Promise<Week | undefined>;
  deleteWeek(id: number): Promise<void>;

  // Meetings
  getMeeting(id: number): Promise<MeetingWithDetails | undefined>;
  createMeeting(meeting: InsertMeeting): Promise<Meeting>;
  updateMeeting(id: number, meeting: Partial<InsertMeeting>): Promise<Meeting>;
  deleteMeeting(id: number): Promise<void>;

  // QA Items
  createQaItem(item: InsertQaItem): Promise<QaItem>;
  updateQaItem(id: number, item: Partial<InsertQaItem>): Promise<QaItem>;
  deleteQaItem(id: number): Promise<void>;

  // Tasks
  createTask(task: InsertTask): Promise<Task>;
  updateTask(id: number, task: Partial<InsertTask>): Promise<Task>;
  deleteTask(id: number): Promise<void>;

  // Search
  search(query: string): Promise<Array<{ id: number, type: string, text: string, weekId: number, meetingId?: number }>>;
}

export class DatabaseStorage implements IStorage {
  async getWeeks(): Promise<WeekWithMeetings[]> {
    const allWeeks = await db.select().from(weeks).orderBy(weeks.weekNumber);
    const allMeetings = await db.select().from(meetings);
    const allTasks = await db.select().from(tasks);

    return allWeeks.map(week => {
      const weekMeetings = allMeetings.filter(m => m.weekId === week.id);
      return {
        ...week,
        meetings: weekMeetings.map(meeting => ({
          ...meeting,
          tasks: allTasks.filter(t => t.meetingId === meeting.id)
        }))
      };
    });
  }

  async getWeekByNumber(weekNumber: number): Promise<Week | undefined> {
    const [week] = await db.select().from(weeks).where(eq(weeks.weekNumber, weekNumber));
    return week;
  }

  async createWeek(insertWeek: InsertWeek): Promise<Week> {
    const [week] = await db.insert(weeks).values(insertWeek).returning();
    return week;
  }

  async updateWeek(id: number, updates: Partial<InsertWeek>): Promise<Week> {
    const [week] = await db.update(weeks)
      .set(updates)
      .where(eq(weeks.id, id))
      .returning();
    return week;
  }

  async deleteWeek(id: number): Promise<void> {
    // Delete cascade logic manually or rely on DB cascade if configured (Drizzle doesn't do it automatically in simple setup)
    // For safety, let's delete children first
    const weekMeetings = await db.select().from(meetings).where(eq(meetings.weekId, id));
    for (const m of weekMeetings) {
      await this.deleteMeeting(m.id);
    }
    await db.delete(weeks).where(eq(weeks.id, id));
  }

  async getMeeting(id: number): Promise<MeetingWithDetails | undefined> {
    const [meeting] = await db.select().from(meetings).where(eq(meetings.id, id));
    if (!meeting) return undefined;

    const items = await db.select().from(qaItems).where(eq(qaItems.meetingId, id));
    const meetingTasks = await db.select().from(tasks).where(eq(tasks.meetingId, id));

    return {
      ...meeting,
      qaItems: items,
      tasks: meetingTasks,
    };
  }

  async createMeeting(insertMeeting: InsertMeeting): Promise<Meeting> {
    const [meeting] = await db.insert(meetings).values(insertMeeting).returning();
    return meeting;
  }

  async updateMeeting(id: number, updates: Partial<InsertMeeting>): Promise<Meeting> {
    const [meeting] = await db.update(meetings)
      .set(updates)
      .where(eq(meetings.id, id))
      .returning();
    return meeting;
  }

  async deleteMeeting(id: number): Promise<void> {
    await db.delete(qaItems).where(eq(qaItems.meetingId, id));
    await db.delete(tasks).where(eq(tasks.meetingId, id));
    await db.delete(meetings).where(eq(meetings.id, id));
  }

  async createQaItem(insertItem: InsertQaItem): Promise<QaItem> {
    const [item] = await db.insert(qaItems).values(insertItem).returning();
    return item;
  }

  async updateQaItem(id: number, updates: Partial<InsertQaItem>): Promise<QaItem> {
    const [item] = await db.update(qaItems)
      .set(updates)
      .where(eq(qaItems.id, id))
      .returning();
    return item;
  }

  async deleteQaItem(id: number): Promise<void> {
    await db.delete(qaItems).where(eq(qaItems.id, id));
  }

  async createTask(insertTask: InsertTask): Promise<Task> {
    const [task] = await db.insert(tasks).values(insertTask).returning();
    return task;
  }

  async updateTask(id: number, updates: Partial<InsertTask>): Promise<Task> {
    const [task] = await db.update(tasks)
      .set(updates)
      .where(eq(tasks.id, id))
      .returning();
    return task;
  }

  async deleteTask(id: number): Promise<void> {
    await db.delete(tasks).where(eq(tasks.id, id));
  }

  async search(query: string): Promise<Array<{ id: number, type: string, text: string, weekId: number, meetingId?: number }>> {
    const searchPattern = `%${query}%`;
    const results: Array<{ id: number, type: string, text: string, weekId: number, meetingId?: number }> = [];

    // Search Meetings status/review fields
    const foundMeetings = await db.select().from(meetings).where(
      or(
        ilike(meetings.status, searchPattern),
        ilike(meetings.weeklyPlanSummary, searchPattern),
        ilike(meetings.reviewSuccess, searchPattern),
        ilike(meetings.reviewObstacles, searchPattern),
        ilike(meetings.nextWeekActions, searchPattern)
      )
    );
    
    for (const m of foundMeetings) {
      results.push({ id: m.id, type: 'meeting', text: `Meeting content found`, weekId: m.weekId, meetingId: m.id });
    }

    // Search QA Items
    const foundQA = await db.select({
      item: qaItems,
      meeting: meetings
    })
    .from(qaItems)
    .innerJoin(meetings, eq(qaItems.meetingId, meetings.id))
    .where(
      or(
        ilike(qaItems.question, searchPattern),
        ilike(qaItems.answer, searchPattern)
      )
    );

    for (const { item, meeting } of foundQA) {
      results.push({ 
        id: item.id, 
        type: 'qa', 
        text: item.question, 
        weekId: meeting.weekId,
        meetingId: meeting.id 
      });
    }

    // Search Tasks
    const foundTasks = await db.select({
      task: tasks,
      meeting: meetings
    })
    .from(tasks)
    .innerJoin(meetings, eq(tasks.meetingId, meetings.id))
    .where(ilike(tasks.title, searchPattern));

    for (const { task, meeting } of foundTasks) {
      results.push({ 
        id: task.id, 
        type: 'task', 
        text: task.title, 
        weekId: meeting.weekId,
        meetingId: meeting.id 
      });
    }

    return results;
  }
}

export const storage = new DatabaseStorage();
