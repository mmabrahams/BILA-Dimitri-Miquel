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
            Weekly Overview
          </h1>
          <p className="text-muted-foreground mt-1">
            Track your internship progress, plan meetings, and review goals.
          </p>
        </div>
        
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="lg" className="shadow-lg shadow-primary/20 hover:shadow-primary/30 transition-all">
              <Plus className="mr-2 h-4 w-4" />
              New Week
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Start a New Week</DialogTitle>
              <DialogDescription>
                Create a new week container to organize your meetings.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit(onSubmit)}>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label htmlFor="weekNumber">Week Number</Label>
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
                  {createWeek.isPending ? "Creating..." : "Create Week"}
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
          <h3 className="mt-4 text-xl font-semibold">No weeks tracked yet</h3>
          <p className="text-muted-foreground mt-2 max-w-sm mx-auto">
            Get started by creating your first week to track meetings and progress.
          </p>
          <Button 
            className="mt-6" 
            variant="secondary"
            onClick={() => setOpen(true)}
          >
            Create Week 1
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
