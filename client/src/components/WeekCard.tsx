import { WeekWithMeetings } from "@shared/schema";
import { format } from "date-fns";
import { CalendarDays, ArrowRight, CheckCircle2, Circle, CheckCircle } from "lucide-react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { useCreateMeeting } from "@/hooks/use-meetings";
import { useUpdateWeek } from "@/hooks/use-weeks";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

interface WeekCardProps {
  week: WeekWithMeetings;
}

export function WeekCard({ week }: WeekCardProps) {
  const { toast } = useToast();
  const createMeeting = useCreateMeeting();
  const updateWeek = useUpdateWeek();

  const startMeeting = week.meetings.find(m => m.type === "START");
  const endMeeting = week.meetings.find(m => m.type === "END");

  const handleCreate = (type: "START" | "END") => {
    createMeeting.mutate(
      {
        weekId: week.id,
        type,
        date: new Date().toISOString(), // Use ISO string
        status: "Concept",
      },
      {
        onSuccess: (data) => {
          window.location.href = `/meetings/${data.id}`;
        },
        onError: () => {
          toast({
            title: "Fout",
            description: "Niet gelukt om bijeenkomst aan te maken",
            variant: "destructive",
          });
        },
      }
    );
  };

  const toggleCompleted = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    updateWeek.mutate({
      id: week.id,
      isCompleted: !week.isCompleted
    });
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "group relative overflow-hidden rounded-2xl border bg-card p-6 shadow-sm transition-all hover:shadow-md",
        week.isCompleted && "bg-green-50/30 border-green-200"
      )}
    >
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className={cn(
            "flex h-10 w-10 items-center justify-center rounded-xl font-display font-bold text-xl transition-colors",
            week.isCompleted ? "bg-green-500 text-white" : "bg-primary/10 text-primary"
          )}>
            {week.weekNumber}
          </div>
          <div>
            <h3 className="font-semibold text-lg leading-none">Week {week.weekNumber}</h3>
            {week.startDate && (
              <p className="text-sm text-muted-foreground mt-1">
                Gestart op {format(new Date(week.startDate), "d MMM yyyy")}
              </p>
            )}
          </div>
        </div>
        
        <button 
          onClick={toggleCompleted}
          className={cn(
            "h-8 w-8 flex items-center justify-center rounded-full border transition-all",
            week.isCompleted 
              ? "bg-green-500 border-green-500 text-white" 
              : "border-muted-foreground/20 text-muted-foreground/20 hover:border-green-500 hover:text-green-500"
          )}
        >
          <CheckCircle className="h-5 w-5" />
        </button>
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
