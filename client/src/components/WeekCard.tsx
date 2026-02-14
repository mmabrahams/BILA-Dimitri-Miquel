import { WeekWithMeetings } from "@shared/schema";
import { format } from "date-fns";
import { CalendarDays, ArrowRight, CheckCircle2, Circle } from "lucide-react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { useCreateMeeting } from "@/hooks/use-meetings";
import { useToast } from "@/hooks/use-toast";

interface WeekCardProps {
  week: WeekWithMeetings;
}

export function WeekCard({ week }: WeekCardProps) {
  const { toast } = useToast();
  const createMeeting = useCreateMeeting();

  const startMeeting = week.meetings.find(m => m.type === "START");
  const endMeeting = week.meetings.find(m => m.type === "END");

  const handleCreate = (type: "START" | "END") => {
    createMeeting.mutate(
      {
        weekId: week.id,
        type,
        date: new Date(), // Default to today
        status: "Draft",
      },
      {
        onSuccess: (data) => {
          window.location.href = `/meetings/${data.id}`;
        },
        onError: () => {
          toast({
            title: "Error",
            description: "Failed to create meeting",
            variant: "destructive",
          });
        },
      }
    );
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="group relative overflow-hidden rounded-2xl border bg-card p-6 shadow-sm transition-all hover:shadow-md"
    >
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary font-display font-bold text-xl">
            {week.weekNumber}
          </div>
          <div>
            <h3 className="font-semibold text-lg leading-none">Week {week.weekNumber}</h3>
            {week.startDate && (
              <p className="text-sm text-muted-foreground mt-1">
                Started {format(new Date(week.startDate), "MMM d, yyyy")}
              </p>
            )}
          </div>
        </div>
        <div className="opacity-0 group-hover:opacity-100 transition-opacity">
          {/* Optional actions for the week itself */}
        </div>
      </div>

      <div className="space-y-3">
        {/* Start of Week Slot */}
        <div className="rounded-xl border bg-muted/30 p-1">
          {startMeeting ? (
            <Link href={`/meetings/${startMeeting.id}`} className="flex items-center justify-between p-3 rounded-lg hover:bg-background hover:shadow-sm transition-all group/item">
              <div className="flex items-center gap-3">
                <div className="h-2 w-2 rounded-full bg-blue-500" />
                <span className="font-medium text-sm">Begin van de week</span>
              </div>
              <ArrowRight className="h-4 w-4 text-muted-foreground opacity-50 group-hover/item:opacity-100 group-hover/item:translate-x-1 transition-all" />
            </Link>
          ) : (
            <button 
              onClick={() => handleCreate("START")}
              disabled={createMeeting.isPending}
              className="w-full flex items-center justify-between p-3 rounded-lg hover:bg-background hover:shadow-sm transition-all text-muted-foreground hover:text-primary group/btn"
            >
              <div className="flex items-center gap-3">
                <div className="h-2 w-2 rounded-full bg-muted-foreground/30" />
                <span className="font-medium text-sm">Week Plannen</span>
              </div>
              <div className="text-xs font-semibold px-2 py-1 rounded bg-muted group-hover/btn:bg-primary/10 transition-colors">
                Aanmaken
              </div>
            </button>
          )}
        </div>

        {/* End of Week Slot */}
        <div className="rounded-xl border bg-muted/30 p-1">
          {endMeeting ? (
            <Link href={`/meetings/${endMeeting.id}`} className="flex items-center justify-between p-3 rounded-lg hover:bg-background hover:shadow-sm transition-all group/item">
              <div className="flex items-center gap-3">
                <div className="h-2 w-2 rounded-full bg-green-500" />
                <span className="font-medium text-sm">Einde van de week</span>
              </div>
              <ArrowRight className="h-4 w-4 text-muted-foreground opacity-50 group-hover/item:opacity-100 group-hover/item:translate-x-1 transition-all" />
            </Link>
          ) : (
            <button 
              onClick={() => handleCreate("END")}
              disabled={createMeeting.isPending}
              className="w-full flex items-center justify-between p-3 rounded-lg hover:bg-background hover:shadow-sm transition-all text-muted-foreground hover:text-primary group/btn"
            >
              <div className="flex items-center gap-3">
                <div className="h-2 w-2 rounded-full bg-muted-foreground/30" />
                <span className="font-medium text-sm">Week Evalueren</span>
              </div>
              <div className="text-xs font-semibold px-2 py-1 rounded bg-muted group-hover/btn:bg-primary/10 transition-colors">
                Aanmaken
              </div>
            </button>
          )}
        </div>
      </div>
    </motion.div>
  );
}
