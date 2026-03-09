import { useMemo } from "react";
import { format, subDays, eachDayOfInterval } from "date-fns";
import { useHabits, useHabitLogs } from "@/hooks/use-habits";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell 
} from "recharts";
import { Flame, Trophy, Activity } from "lucide-react";
import { motion } from "framer-motion";

export default function Progress() {
  const end = new Date();
  const start = subDays(end, 6); // Last 7 days
  
  const startDateStr = format(start, "yyyy-MM-dd");
  const endDateStr = format(end, "yyyy-MM-dd");

  const { data: habits, isLoading: loadingHabits } = useHabits();
  const { data: logs, isLoading: loadingLogs } = useHabitLogs(startDateStr, endDateStr);

  const { chartData, pieData, streaks } = useMemo(() => {
    if (!habits || !logs) return { chartData: [], pieData: [], streaks: [] };

    // 1. Weekly Bar Chart Data
    const days = eachDayOfInterval({ start, end });
    const cData = days.map(day => {
      const dStr = format(day, "yyyy-MM-dd");
      const completions = logs.filter(l => l.date === dStr && l.completed).length;
      return {
        name: format(day, "EEE"), // Mon, Tue...
        fullDate: dStr,
        completed: completions,
      };
    });

    // 2. Pie Chart Data (Overall completion in last 7 days)
    const activeHabitsCount = habits.length;
    const totalPossibleLogs = activeHabitsCount * 7;
    const totalCompleted = logs.filter(l => l.completed).length;
    const totalMissed = totalPossibleLogs - totalCompleted;

    const pData = [
      { name: 'Completed', value: totalCompleted, color: 'hsl(var(--primary))' },
      { name: 'Missed', value: totalMissed > 0 ? totalMissed : 0, color: 'hsl(var(--muted))' }
    ];

    // 3. Current Streaks
    // Simplified logic: Check logs sorted by date descending for each habit.
    const sData = habits.map(habit => {
      const habitLogs = logs.filter(l => l.habitId === habit.id).sort((a, b) => b.date.localeCompare(a.date));
      let streak = 0;
      let checkDate = end;
      
      // Look back up to 7 days to count streak within this window
      for (let i = 0; i < 7; i++) {
        const dStr = format(checkDate, "yyyy-MM-dd");
        const log = habitLogs.find(l => l.date === dStr);
        if (log && log.completed) {
          streak++;
          checkDate = subDays(checkDate, 1);
        } else if (i === 0) {
          // If missed today, check yesterday before breaking streak entirely
          checkDate = subDays(checkDate, 1);
        } else {
          break;
        }
      }
      return { habit, streak };
    }).sort((a, b) => b.streak - a.streak);

    return { chartData: cData, pieData: pData, streaks: sData };
  }, [habits, logs, start, end]);

  if (loadingHabits || loadingLogs) {
    return <div className="p-8">Analyzing progress...</div>;
  }

  const completionRate = pieData[0]?.value && pieData[1] 
    ? Math.round((pieData[0].value / (pieData[0].value + pieData[1].value)) * 100) || 0
    : 0;

  return (
    <div className="p-4 md:p-8 max-w-6xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-display font-bold text-foreground">Insights</h1>
        <p className="text-muted-foreground">Your performance over the last 7 days.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* KPI Cards */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card className="glass-card rounded-3xl border-0 bg-gradient-to-br from-primary/10 to-transparent p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Completion Rate</p>
                <h3 className="text-4xl font-display font-bold text-primary mt-2">{completionRate}%</h3>
              </div>
              <div className="h-12 w-12 rounded-full bg-primary/20 flex items-center justify-center text-primary">
                <Activity className="h-6 w-6" />
              </div>
            </div>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Card className="glass-card rounded-3xl border-0 bg-gradient-to-br from-accent/10 to-transparent p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Top Streak</p>
                <h3 className="text-4xl font-display font-bold text-accent mt-2">
                  {streaks[0]?.streak || 0} <span className="text-xl">days</span>
                </h3>
              </div>
              <div className="h-12 w-12 rounded-full bg-accent/20 flex items-center justify-center text-accent">
                <Flame className="h-6 w-6" fill="currentColor" />
              </div>
            </div>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <Card className="glass-card rounded-3xl border-0 bg-gradient-to-br from-emerald-500/10 to-transparent p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Active Missions</p>
                <h3 className="text-4xl font-display font-bold text-emerald-500 mt-2">{habits?.length || 0}</h3>
              </div>
              <div className="h-12 w-12 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-500">
                <Trophy className="h-6 w-6" />
              </div>
            </div>
          </Card>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Weekly Bar Chart */}
        <Card className="lg:col-span-2 glass-card rounded-3xl border-border/50 shadow-lg p-2">
          <CardHeader>
            <CardTitle className="font-display">Weekly Volume</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: 'hsl(var(--muted-foreground))'}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: 'hsl(var(--muted-foreground))'}} />
                <Tooltip 
                  cursor={{fill: 'hsl(var(--muted)/0.5)'}}
                  contentStyle={{ backgroundColor: 'hsl(var(--card))', borderRadius: '12px', border: '1px solid hsl(var(--border))' }}
                />
                <Bar 
                  dataKey="completed" 
                  fill="hsl(var(--primary))" 
                  radius={[6, 6, 0, 0]} 
                  barSize={40}
                  animationDuration={1500}
                />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Streaks Leaderboard */}
        <Card className="glass-card rounded-3xl border-border/50 shadow-lg flex flex-col">
          <CardHeader>
            <CardTitle className="font-display flex items-center gap-2">
              <Flame className="h-5 w-5 text-accent" />
              Active Streaks
            </CardTitle>
          </CardHeader>
          <CardContent className="flex-1 overflow-y-auto">
            {streaks.length === 0 ? (
              <p className="text-muted-foreground text-center py-10">No active streaks</p>
            ) : (
              <div className="space-y-4">
                {streaks.map((s, i) => (
                  <div key={s.habit.id} className="flex items-center justify-between p-3 rounded-xl bg-muted/30">
                    <span className="font-medium truncate pr-2">{s.habit.name}</span>
                    <div className="flex items-center gap-1 bg-background px-3 py-1 rounded-full shadow-sm border border-border/50">
                      <Flame className={`h-4 w-4 ${s.streak > 0 ? 'text-accent' : 'text-muted-foreground'}`} />
                      <span className={`font-bold ${s.streak > 0 ? 'text-foreground' : 'text-muted-foreground'}`}>
                        {s.streak}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
