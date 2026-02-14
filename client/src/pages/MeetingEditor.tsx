import { useParams, Link } from "wouter";
import { useMeeting, useUpdateMeeting } from "@/hooks/use-meetings";
import Layout from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, ArrowLeft, Save, Trash2, Check, Share2 } from "lucide-react";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";
import { useEffect } from "react";
import { QAList } from "@/components/QAList";
import { TaskList } from "@/components/TaskList";
import { Separator } from "@/components/ui/separator";

export default function MeetingEditor() {
  const { id } = useParams();
  const meetingId = Number(id);
  const { data: meeting, isLoading } = useMeeting(meetingId);
  const updateMeeting = useUpdateMeeting();
  const { toast } = useToast();

  const { register, handleSubmit, reset, watch } = useForm();

  // Reset form when data loads
  useEffect(() => {
    if (meeting) {
      reset({
        status: meeting.status,
        weeklyPlanSummary: meeting.weeklyPlanSummary,
        reviewSuccess: meeting.reviewSuccess,
        reviewObstacles: meeting.reviewObstacles,
        nextWeekActions: meeting.nextWeekActions,
        date: meeting.date ? format(new Date(meeting.date), "yyyy-MM-dd") : "",
      });
    }
  }, [meeting, reset]);

  const onSave = (data: any) => {
    updateMeeting.mutate(
      {
        id: meetingId,
        ...data,
        date: data.date ? new Date(data.date).toISOString() : undefined,
      },
      {
        onSuccess: () => {
          toast({ title: "Changes saved", description: "Your meeting notes are safe." });
        },
      }
    );
  };

  const handleExport = () => {
    if (!meeting) return;
    
    // Simple markdown export
    const text = `
# Meeting - ${meeting.type === 'START' ? 'Start of Week' : 'End of Week'}
Date: ${meeting.date ? format(new Date(meeting.date), "PPP") : 'No date'}
Status: ${meeting.status}

${meeting.type === 'START' ? `## Weekly Plan\n${meeting.weeklyPlanSummary}\n` : ''}
${meeting.type === 'END' ? `## Successes\n${meeting.reviewSuccess}\n\n## Obstacles\n${meeting.reviewObstacles}\n` : ''}

## Questions & Answers
${meeting.qaItems?.map(qa => `- Q: ${qa.question}\n  A: ${qa.answer}`).join('\n')}
    `;
    
    navigator.clipboard.writeText(text);
    toast({ title: "Copied to clipboard", description: "Meeting notes copied as Markdown" });
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-96">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </Layout>
    );
  }

  if (!meeting) return <Layout><div>Meeting not found</div></Layout>;

  const isStartOfWeek = meeting.type === "START";

  return (
    <Layout>
      <div className="max-w-4xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link href="/">
              <Button variant="outline" size="icon" className="h-10 w-10 rounded-full">
                <ArrowLeft className="h-4 w-4" />
              </Button>
            </Link>
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-display font-bold">
                  {isStartOfWeek ? "Weekly Planning" : "Weekly Review"}
                </h1>
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                  isStartOfWeek 
                    ? "bg-blue-50 text-blue-700 border-blue-200" 
                    : "bg-green-50 text-green-700 border-green-200"
                }`}>
                  {isStartOfWeek ? "Start of Week" : "End of Week"}
                </span>
              </div>
              <p className="text-muted-foreground text-sm mt-1">
                Week {meeting.weekId} • Created {format(new Date(meeting.date), "MMMM d")}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={handleExport}>
              <Share2 className="mr-2 h-4 w-4" />
              Exporteren
            </Button>
            <Button onClick={handleSubmit(onSave)} disabled={updateMeeting.isPending}>
              {updateMeeting.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
              Opslaan
            </Button>
          </div>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Column: Form Fields */}
          <div className="lg:col-span-2 space-y-8">
            <div className="bg-card rounded-2xl border shadow-sm p-6 space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground">Datum</label>
                  <Input type="date" {...register("date")} />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground">Status & voortgang</label>
                  <Input {...register("status")} placeholder="bijv. Op schema, hulp nodig" />
                </div>
              </div>
              
              {isStartOfWeek ? (
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Plan deze week</label>
                  <Textarea 
                    {...register("weeklyPlanSummary")} 
                    placeholder="Wat zijn de belangrijkste doelen voor deze week?"
                    className="min-h-[120px] resize-none"
                  />
                </div>
              ) : (
                <>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">Resultaat deze week</label>
                    <Textarea 
                      {...register("reviewSuccess")} 
                      placeholder="Wat is er gelukt?"
                      className="min-h-[100px] resize-none"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">Obstakels</label>
                    <Textarea 
                      {...register("reviewObstacles")} 
                      placeholder="Waar liep je tegenaan?"
                      className="min-h-[100px] resize-none"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">Actiepunten volgende week</label>
                    <Textarea 
                      {...register("nextWeekActions")} 
                      placeholder="Wat moet er nu gebeuren?"
                      className="min-h-[100px] resize-none"
                    />
                  </div>
                </>
              )}
            </div>

            {/* Tasks Section (Mainly for Planning) */}
            <div className="bg-card rounded-2xl border shadow-sm p-6">
              <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
                <Check className="h-5 w-5 text-primary" />
                Actiepunten
              </h3>
              <TaskList meetingId={meetingId} tasks={meeting.tasks} />
            </div>
          </div>

          {/* Right Column: Q&A */}
          <div className="lg:col-span-1 space-y-8">
            <div className="bg-card rounded-2xl border shadow-sm p-6 h-full flex flex-col">
              <h3 className="font-semibold text-lg mb-6">Bespreekpunten</h3>
              
              <div className="space-y-8 flex-1">
                <div>
                  <h4 className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-3">Vragen van stagebegeleider</h4>
                  <QAList meetingId={meetingId} items={meeting.qaItems.filter(i => i.type === 'SUPERVISOR')} type="SUPERVISOR" />
                </div>
                
                <Separator />
                
                <div>
                  <h4 className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-3">Mijn vragen</h4>
                  <QAList meetingId={meetingId} items={meeting.qaItems.filter(i => i.type === 'ME')} type="ME" />
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </Layout>
  );
}
