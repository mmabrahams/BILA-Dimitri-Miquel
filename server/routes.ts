import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // === Weeks ===
  app.get(api.weeks.list.path, async (req, res) => {
    const weeks = await storage.getWeeks();
    res.json(weeks);
  });

  app.post(api.weeks.create.path, async (req, res) => {
    try {
      const input = api.weeks.create.input.parse(req.body);
      const existing = await storage.getWeekByNumber(input.weekNumber);
      if (existing) {
        return res.status(409).json({ message: "Week already exists" });
      }
      const week = await storage.createWeek(input);
      res.status(201).json(week);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  app.delete(api.weeks.delete.path, async (req, res) => {
    await storage.deleteWeek(Number(req.params.id));
    res.status(204).send();
  });

  app.put(api.weeks.update.path, async (req, res) => {
    try {
      const input = api.weeks.update.input.parse(req.body);
      const week = await storage.updateWeek(Number(req.params.id), input);
      res.json(week);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  // === Meetings ===
  app.get(api.meetings.get.path, async (req, res) => {
    const meeting = await storage.getMeeting(Number(req.params.id));
    if (!meeting) {
      return res.status(404).json({ message: "Meeting not found" });
    }
    res.json(meeting);
  });

  app.post(api.meetings.create.path, async (req, res) => {
    try {
      const bodySchema = api.meetings.create.input.extend({
        date: z.coerce.date(),
      });
      const input = bodySchema.parse(req.body);
      const meeting = await storage.createMeeting(input);
      res.status(201).json(meeting);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  app.put(api.meetings.update.path, async (req, res) => {
    try {
      const bodySchema = api.meetings.update.input.extend({
        date: z.coerce.date().optional(),
      });
      const input = bodySchema.parse(req.body);
      const meeting = await storage.updateMeeting(Number(req.params.id), input);
      res.json(meeting);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  app.delete(api.meetings.delete.path, async (req, res) => {
    await storage.deleteMeeting(Number(req.params.id));
    res.status(204).send();
  });

  // === QA Items ===
  app.post(api.qaItems.create.path, async (req, res) => {
    const input = api.qaItems.create.input.parse(req.body);
    const item = await storage.createQaItem(input);
    res.status(201).json(item);
  });

  app.put(api.qaItems.update.path, async (req, res) => {
    const input = api.qaItems.update.input.parse(req.body);
    const item = await storage.updateQaItem(Number(req.params.id), input);
    res.json(item);
  });

  app.delete(api.qaItems.delete.path, async (req, res) => {
    await storage.deleteQaItem(Number(req.params.id));
    res.status(204).send();
  });

  // === Tasks ===
  app.post(api.tasks.create.path, async (req, res) => {
    const input = api.tasks.create.input.parse(req.body);
    const task = await storage.createTask(input);
    res.status(201).json(task);
  });

  app.put(api.tasks.update.path, async (req, res) => {
    const input = api.tasks.update.input.parse(req.body);
    const task = await storage.updateTask(Number(req.params.id), input);
    res.json(task);
  });

  app.delete(api.tasks.delete.path, async (req, res) => {
    await storage.deleteTask(Number(req.params.id));
    res.status(204).send();
  });

  // === Search ===
  app.get(api.search.path, async (req, res) => {
    const q = req.query.q as string;
    if (!q) return res.json([]);
    const results = await storage.search(q);
    res.json(results);
  });

  return httpServer;
}
