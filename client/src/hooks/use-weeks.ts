import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type WeekWithMeetings } from "@shared/routes";
import { type InsertWeek } from "@shared/schema";

export function useWeeks() {
  return useQuery({
    queryKey: [api.weeks.list.path],
    queryFn: async () => {
      const res = await fetch(api.weeks.list.path);
      if (!res.ok) throw new Error("Failed to fetch weeks");
      return api.weeks.list.responses[200].parse(await res.json());
    },
  });
}

export function useCreateWeek() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: InsertWeek) => {
      const res = await fetch(api.weeks.create.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        if (res.status === 409) throw new Error("Week already exists");
        throw new Error("Failed to create week");
      }
      return api.weeks.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.weeks.list.path] });
    },
  });
}

export function useUpdateWeek() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...data }: { id: number } & Partial<InsertWeek>) => {
      const url = buildUrl(api.weeks.update.path, { id });
      const res = await fetch(url, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to update week");
      return api.weeks.update.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.weeks.list.path] });
    },
  });
}

export function useDeleteWeek() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.weeks.delete.path, { id });
      const res = await fetch(url, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete week");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.weeks.list.path] });
    },
  });
}
