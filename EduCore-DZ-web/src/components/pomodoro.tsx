import { useState, useEffect, useRef } from "react";
import { Play, Pause, RotateCcw, Coffee, BookOpen, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type Mode = "work" | "short" | "long";

const MODES: Record<Mode, { label: string; duration: number; color: string; icon: React.FC<any> }> = {
  work: { label: "تركيز", duration: 25 * 60, color: "text-primary", icon: BookOpen },
  short: { label: "راحة قصيرة", duration: 5 * 60, color: "text-emerald-500", icon: Coffee },
  long: { label: "راحة طويلة", duration: 15 * 60, color: "text-blue-500", icon: Coffee },
};

export default function PomodoroTimer() {
  const [mode, setMode] = useState<Mode>("work");
  const [timeLeft, setTimeLeft] = useState(MODES.work.duration);
  const [running, setRunning] = useState(false);
  const [sessions, setSessions] = useState(0);
  const [customWork, setCustomWork] = useState(25);
  const [showSettings, setShowSettings] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => {
        setTimeLeft((t) => {
          if (t <= 1) {
            setRunning(false);
            if (mode === "work") setSessions((s) => s + 1);
            return 0;
          }
          return t - 1;
        });
      }, 1000);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [running, mode]);

  const switchMode = (m: Mode) => {
    setRunning(false);
    setMode(m);
    setTimeLeft(m === "work" ? customWork * 60 : MODES[m].duration);
  };

  const reset = () => {
    setRunning(false);
    setTimeLeft(mode === "work" ? customWork * 60 : MODES[mode].duration);
  };

  const mins = Math.floor(timeLeft / 60);
  const secs = timeLeft % 60;
  const total = mode === "work" ? customWork * 60 : MODES[mode].duration;
  const pct = ((total - timeLeft) / total) * 100;

  const modeInfo = MODES[mode];
  const Icon = modeInfo.icon;

  const size = 200;
  const r = 85;
  const circ = 2 * Math.PI * r;

  return (
    <Card className="border-border/60">
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Icon className={cn("w-5 h-5", modeInfo.color)} />
            <span className="font-medium text-sm">{modeInfo.label}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground">{sessions} جلسة</span>
            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setShowSettings(!showSettings)}>
              <Settings className="w-3.5 h-3.5" />
            </Button>
          </div>
        </div>

        {showSettings && (
          <div className="mb-4 p-3 rounded-lg bg-muted/50 flex items-center gap-3">
            <span className="text-xs text-muted-foreground shrink-0">وقت التركيز (دقيقة):</span>
            <input type="range" min="15" max="60" step="5" value={customWork}
              onChange={(e) => {
                const v = parseInt(e.target.value);
                setCustomWork(v);
                if (mode === "work") setTimeLeft(v * 60);
              }}
              className="flex-1 accent-primary" />
            <span className="text-sm font-bold w-6 text-center">{customWork}</span>
          </div>
        )}

        <div className="flex justify-center mb-4">
          <div className="relative">
            <svg width={size} height={size} className="-rotate-90">
              <circle cx={size / 2} cy={size / 2} r={r} strokeWidth="8"
                stroke="hsl(var(--muted))" fill="none" />
              <circle cx={size / 2} cy={size / 2} r={r} strokeWidth="8"
                stroke={mode === "work" ? "hsl(var(--primary))" : mode === "short" ? "#10b981" : "#3b82f6"}
                fill="none" strokeLinecap="round"
                strokeDasharray={circ}
                strokeDashoffset={circ - (circ * pct) / 100}
                style={{ transition: "stroke-dashoffset 1s linear" }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-4xl font-bold font-mono tabular-nums">
                {String(mins).padStart(2, "0")}:{String(secs).padStart(2, "0")}
              </span>
              <span className={cn("text-xs mt-1", modeInfo.color)}>{modeInfo.label}</span>
            </div>
          </div>
        </div>

        <div className="flex gap-2 justify-center mb-4">
          {(Object.keys(MODES) as Mode[]).map((m) => (
            <Button key={m} size="sm" variant={mode === m ? "default" : "outline"}
              className="text-xs" onClick={() => switchMode(m)}>
              {MODES[m].label}
            </Button>
          ))}
        </div>

        <div className="flex gap-3 justify-center">
          <Button variant="outline" size="icon" onClick={reset}>
            <RotateCcw className="w-4 h-4" />
          </Button>
          <Button className="px-8 gap-2" onClick={() => setRunning(!running)}>
            {running ? <><Pause className="w-4 h-4" />إيقاف</> : <><Play className="w-4 h-4" />ابدأ</>}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
