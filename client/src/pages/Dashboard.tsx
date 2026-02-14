import { useWeeks, useCreateWeek } from "@/hooks/use-weeks";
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

const createWeekSchema = z.object({
  weekNumber: z.coerce.number().min(1, "Week number must be at least 1"),
});

type CreateWeekForm = z.infer<typeof createWeekSchema>;

export default function Dashboard() {
  const { data: weeks, isLoading } = useWeeks();
  const createWeek = useCreateWeek();
  const [open, setOpen] = useState(false);
  const { toast } = useToast();
  
  const { register, handleSubmit, formState: { errors }, reset } = useForm<CreateWeekForm>({
    resolver: zodResolver(createWeekSchema),
    defaultValues: {
      weekNumber: weeks ? weeks.length + 1 : 1
    }
  });

  const onSubmit = (data: CreateWeekForm) => {
    createWeek.mutate(
      { weekNumber: data.weekNumber },
      {
        onSuccess: () => {
          setOpen(false);
          reset();
          toast({ title: "Week created successfully" });
        },
        onError: (err) => {
          toast({ 
            title: "Failed to create week", 
            description: err.message,
            variant: "destructive" 
          });
        }
      }
    );
  };

  return (
    <Layout>
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold tracking-tight text-foreground">
            Wekelijks Overzicht
          </h1>
          <p className="text-muted-foreground mt-1">
            Houd je stagevoortgang bij, plan bijeenkomsten en evalueer doelen.
          </p>
        </div>
        
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="lg" className="shadow-lg shadow-primary/20 hover:shadow-primary/30 transition-all">
              <Plus className="mr-2 h-4 w-4" />
              Nieuwe Week
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Start een Nieuwe Week</DialogTitle>
              <DialogDescription>
                Maak een nieuwe week aan om je bijeenkomsten te organiseren.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit(onSubmit)}>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label htmlFor="weekNumber">Weeknummer</Label>
                  <Input
                    id="weekNumber"
                    type="number"
                    {...register("weekNumber")}
                  />
                  {errors.weekNumber && (
                    <span className="text-sm text-destructive">{errors.weekNumber.message}</span>
                  )}
                </div>
              </div>
              <DialogFooter>
                <Button type="submit" disabled={createWeek.isPending}>
                  {createWeek.isPending ? "Aanmaken..." : "Week Aanmaken"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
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
