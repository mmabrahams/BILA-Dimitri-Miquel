import { useWeeks, useCreateWeek, useUpdateWeek } from "@/hooks/use-weeks";
import Layout from "@/components/Layout";
import { WeekCard } from "@/components/WeekCard";
import { Button } from "@/components/ui/button";
import { Plus, Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";

const createWeekSchema = z.object({
  weekNumber: z.coerce.number().min(1, "Week number must be at least 1"),
});

type CreateWeekForm = z.infer<typeof createWeekSchema>;

export default function Dashboard() {
  const [open, setOpen] = useState(false);
  const { data: weeks, isLoading } = useWeeks();
  const updateWeek = useUpdateWeek();
  const { toast } = useToast();

  const openTasks = weeks?.flatMap(w => 
    w.meetings?.flatMap(m => 
      m.tasks?.filter((t: any) => !t.done).map((t: any) => ({ ...t, weekNumber: w.weekNumber, meetingId: m.id })) || []
    ) || []
  ) || [];

  return (
    <Layout>
      <div className="space-y-8 mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold tracking-tight text-foreground">
            Wekelijks Overzicht
          </h1>
          <p className="text-muted-foreground mt-1">
            Houd je stagevoortgang bij, plan bijeenkomsten en evalueer doelen voor je 20-weekse stage.
          </p>
        </div>

        {openTasks.length > 0 && (
          <div className="bg-card rounded-2xl border shadow-sm p-6">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/10 text-primary text-xs font-bold">
                {openTasks.length}
              </span>
              Openstaande Actiepunten
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {openTasks.slice(0, 6).map((task) => (
                <Link 
                  key={task.id} 
                  href={`/meetings/${task.meetingId}`}
                  className="flex items-center gap-3 p-3 rounded-xl border bg-muted/30 hover:bg-muted/50 transition-colors group"
                >
                  <div className="h-2 w-2 rounded-full bg-primary" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{task.title}</p>
                    <p className="text-xs text-muted-foreground">Week {task.weekNumber}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : weeks?.length === 0 ? (
        <div className="text-center py-24 rounded-3xl border border-dashed bg-muted/30">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-muted">
            <CalendarDays className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="mt-4 text-xl font-semibold">Nog geen weken bijgehouden</h3>
          <p className="text-muted-foreground mt-2 max-w-sm mx-auto">
            Begin door je eerste week aan te maken om bijeenkomsten en voortgang bij te houden.
          </p>
          <Button 
            className="mt-6" 
            variant="secondary"
            onClick={() => setOpen(true)}
          >
            Maak Week 1 aan
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {weeks?.map((week) => (
            <WeekCard key={week.id} week={week} />
          ))}
        </div>
      )}
    </Layout>
  );
}

// Helper component for WeekCard import
import { CalendarDays } from "lucide-react";
