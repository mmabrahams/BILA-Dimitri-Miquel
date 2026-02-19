import { useState } from "react";
import { Task } from "@shared/schema";
import { useCreateTask, useUpdateTask, useDeleteTask } from "@/hooks/use-meetings";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Plus, X, GripVertical } from "lucide-react";
import { cn } from "@/lib/utils";

interface TaskListProps {
  meetingId: number;
  tasks: Task[];
}

export function TaskList({ meetingId, tasks }: TaskListProps) {
  const [newTask, setNewTask] = useState("");
  const createTask = useCreateTask();
  const updateTask = useUpdateTask();
  const deleteTask = useDeleteTask();

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTask.trim()) return;
    createTask.mutate(
      { meetingId, title: newTask, done: false, priority: "medium" },
      { onSuccess: () => setNewTask("") }
    );
  };

  return (
    <div className="space-y-4">
      <form onSubmit={handleAdd} className="flex gap-2">
        <Input 
          placeholder="Nieuw actiepunt..." 
          value={newTask}
          onChange={(e) => setNewTask(e.target.value)}
          className="flex-1"
        />
        <Button type="submit" size="icon" disabled={!newTask.trim()}>
          <Plus className="h-4 w-4" />
        </Button>
      </form>

      <div className="space-y-2">
        {tasks.map((task) => (
          <div 
            key={task.id} 
            className={cn(
              "group flex items-center gap-3 rounded-lg border p-3 transition-all hover:bg-muted/50",
              task.done && "bg-muted/30 opacity-60"
            )}
          >
            <GripVertical className="h-4 w-4 text-muted-foreground/30 cursor-move opacity-0 group-hover:opacity-100 transition-opacity" />
            <Checkbox 
              checked={!!task.done} 
              onCheckedChange={(checked) => updateTask.mutate({ id: task.id, meetingId, done: checked === true })}
            />
            <Input 
              value={task.title}
              onChange={(e) => updateTask.mutate({ id: task.id, meetingId, title: e.target.value })}
              className={cn(
                "flex-1 border-0 bg-transparent p-0 h-auto focus-visible:ring-0",
                task.done && "line-through text-muted-foreground"
              )}
            />
            <button 
              onClick={() => deleteTask.mutate({ id: task.id, meetingId })}
              className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive transition-opacity"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ))}
        
        {tasks.length === 0 && (
          <div className="text-center py-8 text-muted-foreground text-sm">
            Nog geen actiepunten.
          </div>
        )}
      </div>
    </div>
  );
}
