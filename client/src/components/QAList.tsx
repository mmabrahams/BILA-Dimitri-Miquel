import { useState } from "react";
import { QaItem } from "@shared/schema";
import { useCreateQaItem, useUpdateQaItem, useDeleteQaItem } from "@/hooks/use-meetings";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Plus, X, MessageCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface QAListProps {
  meetingId: number;
  items: QaItem[];
  type: "SUPERVISOR" | "ME";
}

export function QAList({ meetingId, items, type }: QAListProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [newQuestion, setNewQuestion] = useState("");
  
  const createItem = useCreateQaItem();
  const updateItem = useUpdateQaItem();
  const deleteItem = useDeleteQaItem();

  const handleAdd = () => {
    if (!newQuestion.trim()) return;
    createItem.mutate(
      { meetingId, type, question: newQuestion, answer: "" },
      { onSuccess: () => { setNewQuestion(""); setIsAdding(false); } }
    );
  };

  return (
    <div className="space-y-4">
      <div className="space-y-3">
        {items.map((item) => (
          <QAItemCard 
            key={item.id} 
            item={item} 
            onUpdate={(data) => updateItem.mutate({ id: item.id, meetingId, ...data })}
            onDelete={() => deleteItem.mutate({ id: item.id, meetingId })}
          />
        ))}
      </div>

      {isAdding ? (
        <div className="rounded-lg border bg-muted/30 p-3 space-y-3 animate-in fade-in slide-in-from-top-2">
          <Input 
            autoFocus
            placeholder="Type je vraag..."
            value={newQuestion}
            onChange={(e) => setNewQuestion(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
          />
          <div className="flex justify-end gap-2">
            <Button size="sm" variant="ghost" onClick={() => setIsAdding(false)}>Annuleren</Button>
            <Button size="sm" onClick={handleAdd}>Toevoegen</Button>
          </div>
        </div>
      ) : (
        <Button 
          variant="ghost" 
          size="sm" 
          className="w-full text-muted-foreground hover:text-primary dashed-border"
          onClick={() => setIsAdding(true)}
        >
          <Plus className="mr-2 h-3.5 w-3.5" />
          Vraag Toevoegen
        </Button>
      )}
    </div>
  );
}

function QAItemCard({ item, onUpdate, onDelete }: { item: QaItem, onUpdate: (d: Partial<QaItem>) => void, onDelete: () => void }) {
  const [isExpanded, setIsExpanded] = useState(!!item.answer);

  return (
    <div className="group rounded-xl border bg-background p-3 shadow-sm hover:shadow-md transition-all">
      <div className="flex items-start gap-2">
        <MessageCircle className="h-4 w-4 mt-1 text-primary/50" />
        <div className="flex-1 space-y-2">
          <Input 
            className="border-0 p-0 h-auto font-medium focus-visible:ring-0 bg-transparent"
            value={item.question}
            onChange={(e) => onUpdate({ question: e.target.value })}
          />
          
          {(isExpanded || item.answer) ? (
            <div className="pt-2 border-t mt-2">
              <Textarea 
                placeholder="Antwoord..."
                className="min-h-[60px] resize-none text-sm text-muted-foreground border-0 p-0 focus-visible:ring-0 bg-transparent"
                value={item.answer || ""}
                onChange={(e) => onUpdate({ answer: e.target.value })}
              />
            </div>
          ) : (
            <button 
              onClick={() => setIsExpanded(true)}
              className="text-xs text-muted-foreground hover:text-primary transition-colors"
            >
              + Antwoord Toevoegen
            </button>
          )}
        </div>
        <button 
          onClick={onDelete}
          className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive transition-all"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
