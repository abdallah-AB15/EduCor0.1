import { useState, useEffect } from "react";
import { Target, Plus, Trash2, Check, Trophy, Flame, Star, Clock, BookOpen, Zap } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

type Goal = {
  id: string;
  title: string;
  type: "daily" | "weekly";
  target: number;
  current: number;
  unit: string;
  icon: string;
  color: string;
  completed: boolean;
  createdAt: string;
};

const ICON_OPTIONS = [
  { icon: "📚", label: "دراسة" },
  { icon: "✏️", label: "تمارين" },
  { icon: "🔢", label: "رياضيات" },
  { icon: "🔬", label: "علوم" },
  { icon: "📖", label: "قراءة" },
  { icon: "🎯", label: "هدف" },
  { icon: "⏱️", label: "وقت" },
  { icon: "💪", label: "تحدي" },
];

const COLORS = [
  { value: "bg-primary/10 text-primary border-primary/30", label: "أخضر" },
  { value: "bg-amber-50 text-amber-700 border-amber-300", label: "ذهبي" },
  { value: "bg-purple-50 text-purple-700 border-purple-300", label: "بنفسجي" },
  { value: "bg-blue-50 text-blue-700 border-blue-300", label: "أزرق" },
  { value: "bg-rose-50 text-rose-700 border-rose-300", label: "أحمر" },
];

const defaultGoals: Goal[] = [
  { id: "1", title: "ساعات الدراسة اليومية", type: "daily", target: 4, current: 0, unit: "ساعة", icon: "⏱️", color: COLORS[0].value, completed: false, createdAt: new Date().toISOString() },
  { id: "2", title: "حل تمارين الرياضيات", type: "daily", target: 5, current: 0, unit: "تمرين", icon: "🔢", color: COLORS[1].value, completed: false, createdAt: new Date().toISOString() },
  { id: "3", title: "مراجعة دروس الأسبوع", type: "weekly", target: 3, current: 0, unit: "درس", icon: "📚", color: COLORS[2].value, completed: false, createdAt: new Date().toISOString() },
];

function GoalCard({ goal, onUpdate, onDelete }: { goal: Goal; onUpdate: (g: Goal) => void; onDelete: () => void }) {
  const pct = Math.min(100, (goal.current / goal.target) * 100);
  const done = goal.current >= goal.target;

  return (
    <Card className={cn("border transition-all duration-300", done ? "border-emerald-300 bg-emerald-50/50" : "border-border/60")}>
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <div className={cn("w-11 h-11 rounded-xl flex items-center justify-center text-xl shrink-0 border", goal.color)}>
            {goal.icon}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-medium text-sm">{goal.title}</p>
                <div className="flex items-center gap-2 mt-0.5">
                  <Badge variant="outline" className="text-[10px] px-1.5 py-0">
                    {goal.type === "daily" ? "يومي" : "أسبوعي"}
                  </Badge>
                  {done && <Badge className="text-[10px] px-1.5 py-0 bg-emerald-100 text-emerald-700">✅ مكتمل</Badge>}
                </div>
              </div>
              <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:text-destructive shrink-0"
                onClick={onDelete}>
                <Trash2 className="w-3.5 h-3.5" />
              </Button>
            </div>
            <div className="mt-3">
              <div className="flex items-center justify-between text-xs text-muted-foreground mb-1.5">
                <span>{goal.current} / {goal.target} {goal.unit}</span>
                <span className="font-medium text-foreground">{Math.round(pct)}%</span>
              </div>
              <Progress value={pct} className="h-2" />
            </div>
            <div className="flex items-center gap-2 mt-3">
              <Button size="sm" variant="outline" className="h-7 px-3 text-xs gap-1"
                onClick={() => onUpdate({ ...goal, current: Math.max(0, goal.current - 1) })}>
                −
              </Button>
              <Button size="sm" className={cn("h-7 px-3 text-xs gap-1 flex-1", done ? "bg-emerald-500 hover:bg-emerald-600" : "")}
                onClick={() => onUpdate({ ...goal, current: Math.min(goal.target, goal.current + 1), completed: goal.current + 1 >= goal.target })}>
                <Check className="w-3 h-3" />
                {done ? "مكتمل 🎉" : "+1"}
              </Button>
              <Button size="sm" variant="outline" className="h-7 px-3 text-xs"
                onClick={() => onUpdate({ ...goal, current: Math.min(goal.target * 2, goal.current + 1) })}>
                +
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function AddGoalModal({ onAdd, onClose }: { onAdd: (g: Goal) => void; onClose: () => void }) {
  const [form, setForm] = useState({ title: "", type: "daily" as "daily" | "weekly", target: "5", unit: "تمرين", icon: "🎯", color: COLORS[0].value });

  const handleSubmit = () => {
    if (!form.title.trim()) return;
    onAdd({
      id: Date.now().toString(),
      title: form.title,
      type: form.type,
      target: parseInt(form.target) || 5,
      current: 0,
      unit: form.unit,
      icon: form.icon,
      color: form.color,
      completed: false,
      createdAt: new Date().toISOString(),
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <Card className="w-full max-w-md" onClick={(e) => e.stopPropagation()}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Target className="w-5 h-5 text-primary" /> هدف جديد</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <p className="text-sm font-medium mb-1.5">عنوان الهدف</p>
            <Input placeholder="مثال: حل تمارين الفيزياء" value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })} autoFocus />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <p className="text-sm font-medium mb-1.5">النوع</p>
              <div className="flex gap-2">
                {(["daily", "weekly"] as const).map((t) => (
                  <Button key={t} size="sm" variant={form.type === t ? "default" : "outline"} className="flex-1 text-xs"
                    onClick={() => setForm({ ...form, type: t })}>
                    {t === "daily" ? "يومي" : "أسبوعي"}
                  </Button>
                ))}
              </div>
            </div>
            <div>
              <p className="text-sm font-medium mb-1.5">الهدف</p>
              <div className="flex gap-2">
                <Input className="w-20" type="number" value={form.target}
                  onChange={(e) => setForm({ ...form, target: e.target.value })} />
                <Input placeholder="وحدة" value={form.unit}
                  onChange={(e) => setForm({ ...form, unit: e.target.value })} />
              </div>
            </div>
          </div>
          <div>
            <p className="text-sm font-medium mb-1.5">الأيقونة</p>
            <div className="flex flex-wrap gap-2">
              {ICON_OPTIONS.map(({ icon }) => (
                <button key={icon} onClick={() => setForm({ ...form, icon })}
                  className={cn("w-9 h-9 rounded-lg text-lg hover:bg-muted transition-colors", form.icon === icon ? "bg-primary/20 ring-2 ring-primary" : "bg-muted")}>
                  {icon}
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="text-sm font-medium mb-1.5">اللون</p>
            <div className="flex gap-2">
              {COLORS.map((c) => (
                <button key={c.value} onClick={() => setForm({ ...form, color: c.value })}
                  className={cn("w-8 h-8 rounded-full border-2", c.value.includes("primary") ? "bg-primary" : c.value.includes("amber") ? "bg-amber-400" : c.value.includes("purple") ? "bg-purple-400" : c.value.includes("blue") ? "bg-blue-400" : "bg-rose-400",
                    form.color === c.value ? "border-foreground scale-110" : "border-transparent")} />
              ))}
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <Button className="flex-1" onClick={handleSubmit}>إضافة الهدف</Button>
            <Button variant="outline" onClick={onClose}>إلغاء</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function GoalsPage() {
  const [goals, setGoals] = useState<Goal[]>(() => {
    try {
      const saved = localStorage.getItem("educore-goals");
      return saved ? JSON.parse(saved) : defaultGoals;
    } catch { return defaultGoals; }
  });
  const [showAdd, setShowAdd] = useState(false);
  const [filter, setFilter] = useState<"all" | "daily" | "weekly">("all");

  useEffect(() => {
    localStorage.setItem("educore-goals", JSON.stringify(goals));
  }, [goals]);

  const updateGoal = (id: string, g: Goal) => setGoals((prev) => prev.map((x) => x.id === id ? g : x));
  const deleteGoal = (id: string) => setGoals((prev) => prev.filter((x) => x.id !== id));
  const addGoal = (g: Goal) => setGoals((prev) => [...prev, g]);

  const filtered = goals.filter((g) => filter === "all" || g.type === filter);
  const completed = goals.filter((g) => g.current >= g.target).length;
  const streak = Math.min(goals.length, completed + 1);

  const resetDaily = () => setGoals((prev) =>
    prev.map((g) => g.type === "daily" ? { ...g, current: 0, completed: false } : g)
  );
  const resetWeekly = () => setGoals((prev) =>
    prev.map((g) => g.type === "weekly" ? { ...g, current: 0, completed: false } : g)
  );

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {showAdd && <AddGoalModal onAdd={addGoal} onClose={() => setShowAdd(false)} />}

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-serif font-bold text-primary flex items-center gap-2">
            <Target className="w-7 h-7" /> الأهداف الدراسية
          </h1>
          <p className="text-muted-foreground mt-1">تتبع تقدمك اليومي والأسبوعي</p>
        </div>
        <Button className="gap-2" onClick={() => setShowAdd(true)}>
          <Plus className="w-4 h-4" /> هدف جديد
        </Button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card className="bg-primary/5 border-primary/20">
          <CardContent className="p-4 text-center">
            <Trophy className="w-6 h-6 text-primary mx-auto mb-1" />
            <p className="text-2xl font-bold text-primary">{completed}</p>
            <p className="text-xs text-muted-foreground">مكتمل اليوم</p>
          </CardContent>
        </Card>
        <Card className="bg-amber-50 border-amber-200">
          <CardContent className="p-4 text-center">
            <Flame className="w-6 h-6 text-amber-500 mx-auto mb-1" />
            <p className="text-2xl font-bold text-amber-600">{streak}</p>
            <p className="text-xs text-muted-foreground">سلسلة الإنجاز</p>
          </CardContent>
        </Card>
        <Card className="bg-purple-50 border-purple-200">
          <CardContent className="p-4 text-center">
            <Star className="w-6 h-6 text-purple-500 mx-auto mb-1" />
            <p className="text-2xl font-bold text-purple-600">{goals.length}</p>
            <p className="text-xs text-muted-foreground">إجمالي الأهداف</p>
          </CardContent>
        </Card>
        <Card className="bg-emerald-50 border-emerald-200">
          <CardContent className="p-4 text-center">
            <Zap className="w-6 h-6 text-emerald-500 mx-auto mb-1" />
            <p className="text-2xl font-bold text-emerald-600">
              {goals.length > 0 ? Math.round((completed / goals.length) * 100) : 0}%
            </p>
            <p className="text-xs text-muted-foreground">نسبة الإنجاز</p>
          </CardContent>
        </Card>
      </div>

      <div className="flex items-center gap-2">
        {(["all", "daily", "weekly"] as const).map((f) => (
          <Button key={f} size="sm" variant={filter === f ? "default" : "outline"} onClick={() => setFilter(f)}>
            {f === "all" ? "الكل" : f === "daily" ? "يومية" : "أسبوعية"}
          </Button>
        ))}
        <div className="flex-1" />
        <Button size="sm" variant="ghost" className="text-xs text-muted-foreground" onClick={resetDaily}>إعادة اليومية</Button>
        <Button size="sm" variant="ghost" className="text-xs text-muted-foreground" onClick={resetWeekly}>إعادة الأسبوعية</Button>
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-16 border rounded-xl bg-card/50">
          <Target className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
          <h3 className="text-lg font-medium mb-2">لا توجد أهداف</h3>
          <p className="text-muted-foreground mb-6">ابدأ بإضافة هدف دراسي يومي أو أسبوعي</p>
          <Button onClick={() => setShowAdd(true)}><Plus className="w-4 h-4 mr-2" />هدف جديد</Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((g) => (
            <GoalCard key={g.id} goal={g}
              onUpdate={(updated) => updateGoal(g.id, updated)}
              onDelete={() => deleteGoal(g.id)} />
          ))}
        </div>
      )}
    </div>
  );
}
