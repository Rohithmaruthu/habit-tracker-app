import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useHabits, useCreateHabit, useUpdateHabit, useDeleteHabit } from "@/hooks/use-habits";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card } from "@/components/ui/card";
import { Plus, Edit2, Trash2, Infinity as InfinityIcon, Flag } from "lucide-react";

export default function ManageHabits() {
  const { data: habits, isLoading } = useHabits();
  const { mutate: createHabit, isPending: isCreating } = useCreateHabit();
  const { mutate: updateHabit, isPending: isUpdating } = useUpdateHabit();
  const { mutate: deleteHabit } = useDeleteHabit();

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  
  const [form, setForm] = useState<{name: string, type: 'infinite' | 'challenge', challengeDays: string}>({
    name: "",
    type: "infinite",
    challengeDays: "30"
  });

  const openCreate = () => {
    setForm({ name: "", type: "infinite", challengeDays: "30" });
    setEditingId(null);
    setIsDialogOpen(true);
  };

  const openEdit = (habit: any) => {
    setForm({
      name: habit.name,
      type: habit.type,
      challengeDays: habit.challengeDays?.toString() || "30"
    });
    setEditingId(habit.id);
    setIsDialogOpen(true);
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      name: form.name,
      type: form.type,
      challengeDays: form.type === 'challenge' ? parseInt(form.challengeDays) : null
    };

    if (editingId) {
      updateHabit({ id: editingId, data: payload }, {
        onSuccess: () => setIsDialogOpen(false)
      });
    } else {
      createHabit(payload as any, {
        onSuccess: () => setIsDialogOpen(false)
      });
    }
  };

  if (isLoading) {
    return <div className="p-8">Loading habits...</div>;
  }

  return (
    <div className="p-4 md:p-8 max-w-5xl mx-auto space-y-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">Manage Habits</h1>
          <p className="text-muted-foreground">Add, edit, or remove your daily missions.</p>
        </div>
        <Button 
          onClick={openCreate}
          className="rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/20 hover:shadow-xl transition-all"
        >
          <Plus className="mr-2 h-5 w-5" />
          Add Habit
        </Button>
      </div>

      <div className="grid grid-cols-1 space-y-4">
        <AnimatePresence>
          {habits?.map((habit) => (
            <motion.div
              key={habit.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, height: 0, marginBottom: 0 }}
            >
              <Card className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 sm:p-6 rounded-2xl glass-card transition-all hover:border-primary/30 group">
                <div className="flex items-center gap-4 mb-4 sm:mb-0">
                  <div className={`h-12 w-12 rounded-xl flex items-center justify-center shadow-inner ${habit.type === 'challenge' ? 'bg-accent/10 text-accent' : 'bg-primary/10 text-primary'}`}>
                    {habit.type === 'challenge' ? <Flag className="h-6 w-6" /> : <InfinityIcon className="h-6 w-6" />}
                  </div>
                  <div>
                    <h3 className="font-bold text-lg text-foreground">{habit.name}</h3>
                    <p className="text-sm font-medium text-muted-foreground flex items-center gap-1">
                      {habit.type === 'infinite' ? 'Infinite pursuit' : `${habit.challengeDays} Day Challenge`}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => openEdit(habit)}
                    className="rounded-lg flex-1 sm:flex-none border-border/50 hover:bg-primary/10 hover:text-primary"
                  >
                    <Edit2 className="h-4 w-4 mr-2" /> Edit
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => {
                      if(confirm("Are you sure you want to delete this habit? All progress will be lost.")) {
                        deleteHabit(habit.id);
                      }
                    }}
                    className="rounded-lg flex-1 sm:flex-none border-border/50 hover:bg-destructive/10 hover:text-destructive hover:border-destructive/30"
                  >
                    <Trash2 className="h-4 w-4 mr-2" /> Delete
                  </Button>
                </div>
              </Card>
            </motion.div>
          ))}
        </AnimatePresence>
        
        {habits?.length === 0 && (
          <div className="text-center py-20 bg-muted/30 rounded-3xl border border-dashed border-border/50">
            <p className="text-muted-foreground">Your habit list is empty. Time to build discipline.</p>
          </div>
        )}
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[425px] rounded-3xl p-6">
          <form onSubmit={onSubmit}>
            <DialogHeader>
              <DialogTitle className="text-2xl font-display">
                {editingId ? "Edit Habit" : "Create Habit"}
              </DialogTitle>
            </DialogHeader>
            
            <div className="grid gap-6 py-6">
              <div className="space-y-2">
                <Label htmlFor="name" className="font-semibold">Habit Name</Label>
                <Input 
                  id="name" 
                  value={form.name}
                  onChange={(e) => setForm({...form, name: e.target.value})}
                  placeholder="e.g., Read 10 pages, Meditate, Code..."
                  className="rounded-xl border-border focus:ring-primary/20"
                  required
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="type" className="font-semibold">Pursuit Type</Label>
                <Select value={form.type} onValueChange={(val: any) => setForm({...form, type: val})}>
                  <SelectTrigger className="rounded-xl border-border focus:ring-primary/20">
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl">
                    <SelectItem value="infinite" className="rounded-lg">Infinite (Lifestyle)</SelectItem>
                    <SelectItem value="challenge" className="rounded-lg">Challenge (Fixed Duration)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <AnimatePresence>
                {form.type === "challenge" && (
                  <motion.div 
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="space-y-2 overflow-hidden"
                  >
                    <Label htmlFor="days" className="font-semibold">Challenge Duration (Days)</Label>
                    <Input 
                      id="days" 
                      type="number"
                      min="1"
                      value={form.challengeDays}
                      onChange={(e) => setForm({...form, challengeDays: e.target.value})}
                      className="rounded-xl border-border focus:ring-primary/20"
                      required={form.type === 'challenge'}
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            
            <DialogFooter>
              <Button 
                type="submit" 
                className="w-full rounded-xl bg-gradient-to-r from-primary to-primary/80"
                disabled={isCreating || isUpdating}
              >
                {isCreating || isUpdating ? "Saving..." : "Save Mission"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
