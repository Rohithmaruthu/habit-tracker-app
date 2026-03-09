import { useMemo } from "react";
import { format } from "date-fns";
import { motion } from "framer-motion";
import confetti from "canvas-confetti";
import { useHabits, useHabitLogs, useToggleHabitLog } from "@/hooks/use-habits";
import { Card } from "@/components/ui/card";
import { Check, Flame, Target } from "lucide-react";

const MOTIVATIONAL_MESSAGES = [
  "Great job. Discipline compounds.",
  "Don't break the chain.",
  "You missed yesterday. No excuses today.",
  "Small steps every day.",
  "Progress over perfection.",
  "Show up for yourself today."
];

export default function Dashboard() {
  const today = format(new Date(), "yyyy-MM-dd");
  
  const { data: habits, isLoading: loadingHabits } = useHabits();
  const { data: logs, isLoading: loadingLogs } = useHabitLogs(today, today);
  const { mutate: toggleHabit, isPending: isToggling } = useToggleHabitLog();

  const message = useMemo(() => {
    return MOTIVATIONAL_MESSAGES[Math.floor(Math.random() * MOTIVATIONAL_MESSAGES.length)];
  }, []);

  const handleToggle = (habitId: number, currentlyCompleted: boolean) => {
    if (isToggling) return;
    
    toggleHabit({ habitId, date: today, completed: !currentlyCompleted });
    
    // Gamification: Fire confetti on completion
    if (!currentlyCompleted) {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#8b5cf6', '#f97316', '#10b981']
      });
    }
  };

  if (loadingHabits || loadingLogs) {
    return (
      <div className="p-8 flex items-center justify-center min-h-full">
        <div className="h-8 w-8 rounded-full border-4 border-primary border-t-transparent animate-spin"></div>
      </div>
    );
  }

  const completedCount = habits?.filter(h => logs?.find(l => l.habitId === h.id && l.completed))?.length || 0;
  const totalCount = habits?.length || 0;
  const progressPercent = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;

  return (
    <div className="p-4 md:p-8 max-w-5xl mx-auto space-y-8">
      {/* Header Section */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-primary to-accent p-8 text-white shadow-xl shadow-primary/20"
      >
        <div className="relative z-10">
          <h1 className="text-4xl md:text-5xl font-display font-bold mb-2">Today</h1>
          <p className="text-lg md:text-xl font-medium opacity-90">{message}</p>
          
          <div className="mt-8 flex items-center gap-4">
            <div className="flex-1 bg-black/20 rounded-full h-3 overflow-hidden backdrop-blur-sm">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${progressPercent}%` }}
                transition={{ duration: 1, ease: "easeOut" }}
                className="h-full bg-white rounded-full"
              />
            </div>
            <span className="font-bold text-sm bg-black/20 px-3 py-1 rounded-full backdrop-blur-sm">
              {completedCount} / {totalCount}
            </span>
          </div>
        </div>
        
        {/* Decorative background patterns */}
        <div className="absolute right-0 top-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3"></div>
      </motion.div>

      {/* Habits List */}
      <div>
        <h2 className="text-2xl font-display font-bold mb-6 flex items-center gap-2">
          <Target className="h-6 w-6 text-primary" />
          Your Daily Missions
        </h2>
        
        {(!habits || habits.length === 0) ? (
          <div className="text-center py-16 border-2 border-dashed border-border rounded-3xl bg-muted/20">
            <Target className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-50" />
            <h3 className="text-xl font-bold text-foreground">No habits yet</h3>
            <p className="text-muted-foreground mt-2">Go to Manage Habits to create your first mission.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {habits.map((habit, i) => {
              const isCompleted = !!logs?.find(l => l.habitId === habit.id && l.completed);
              
              return (
                <motion.div
                  key={habit.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.05 }}
                  onClick={() => handleToggle(habit.id, isCompleted)}
                  className={`
                    relative cursor-pointer overflow-hidden rounded-2xl p-6 transition-all duration-300
                    hover:-translate-y-1 hover:shadow-xl
                    ${isCompleted 
                      ? 'bg-primary/10 border-primary/20 shadow-primary/5 border' 
                      : 'bg-card border border-border shadow-md shadow-black/5'}
                  `}
                >
                  <div className="flex items-center justify-between z-10 relative">
                    <div className="flex-1 pr-4">
                      <div className="flex items-center gap-2 mb-1">
                        {habit.type === 'challenge' && (
                          <span className="text-[10px] font-bold uppercase tracking-wider bg-accent/20 text-accent px-2 py-0.5 rounded-full">
                            Challenge
                          </span>
                        )}
                      </div>
                      <h3 className={`text-xl font-bold transition-colors ${isCompleted ? 'text-primary line-through opacity-70' : 'text-foreground'}`}>
                        {habit.name}
                      </h3>
                    </div>
                    
                    <div className={`
                      flex items-center justify-center w-10 h-10 rounded-full transition-all duration-300 shadow-inner
                      ${isCompleted 
                        ? 'bg-gradient-to-br from-primary to-accent text-white scale-110' 
                        : 'bg-muted text-transparent hover:bg-muted-foreground/20'}
                    `}>
                      <Check className="h-5 w-5" strokeWidth={3} />
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
