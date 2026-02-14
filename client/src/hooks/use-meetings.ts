import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type MeetingWithDetails } from "@shared/routes";
import { type InsertMeeting, type InsertQaItem, type InsertTask } from "@shared/schema";

// --- Meetings ---

export function useMeeting(id: number) {
  return useQuery({
    queryKey: [api.meetings.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.meetings.get.path, { id });
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch meeting");
      return api.meetings.get.responses[200].parse(await res.json());
    },
    enabled: !!id,
  });
}

export function useCreateMeeting() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: InsertMeeting) => {
      const res = await fetch(api.meetings.create.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to create meeting");
      return api.meetings.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.weeks.list.path] });
    },
  });
}

export function useUpdateMeeting() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...data }: { id: number } & Partial<InsertMeeting>) => {
      const url = buildUrl(api.meetings.update.path, { id });
      const res = await fetch(url, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to update meeting");
      return api.meetings.update.responses[200].parse(await res.json());
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: [api.meetings.get.path, data.id] });
      queryClient.invalidateQueries({ queryKey: [api.weeks.list.path] });
    },
  });
}

// --- QA Items ---

export function useCreateQaItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: InsertQaItem) => {
      const res = await fetch(api.qaItems.create.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to create QA item");
      return api.qaItems.create.responses[201].parse(await res.json());
    },
    onSuccess: (_, variables) => {
      // Invalidate the specific meeting this item belongs to
      queryClient.invalidateQueries({ queryKey: [api.meetings.get.path, variables.meetingId] });
    },
  });
}

export function useUpdateQaItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, meetingId, ...data }: { id: number, meetingId: number } & Partial<InsertQaItem>) => {
      const url = buildUrl(api.qaItems.update.path, { id });
      const res = await fetch(url, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to update QA item");
      return api.qaItems.update.responses[200].parse(await res.json());
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [api.meetings.get.path, variables.meetingId] });
    },
  });
}

export function useDeleteQaItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, meetingId }: { id: number, meetingId: number }) => {
      const url = buildUrl(api.qaItems.delete.path, { id });
      const res = await fetch(url, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete QA item");
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [api.meetings.get.path, variables.meetingId] });
    },
  });
}

// --- Tasks ---

export function useCreateTask() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: InsertTask) => {
      const res = await fetch(api.tasks.create.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to create task");
      return api.tasks.create.responses[201].parse(await res.json());
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [api.meetings.get.path, variables.meetingId] });
    },
  });
}

export function useUpdateTask() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, meetingId, ...data }: { id: number, meetingId: number } & Partial<InsertTask>) => {
      const url = buildUrl(api.tasks.update.path, { id });
      const res = await fetch(url, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to update task");
      return api.tasks.update.responses[200].parse(await res.json());
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [api.meetings.get.path, variables.meetingId] });
    },
  });
}

export function useDeleteTask() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, meetingId }: { id: number, meetingId: number }) => {
      const url = buildUrl(api.tasks.delete.path, { id });
      const res = await fetch(url, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete task");
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [api.meetings.get.path, variables.meetingId] });
    },
  });
}
