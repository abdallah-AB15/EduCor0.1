import { useState } from "react";
import { Calculator, Plus, Trash2, TrendingUp, Award, ChevronDown, ChevronUp } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const SUBJECTS = [
  "الرياضيات", "الفيزياء", "الكيمياء", "اللغة العربية",
  "اللغة الفرنسية", "اللغة الإنجليزية", "التاريخ والجغرافيا",
  "الفلسفة", "العلوم الطبيعية", "التربية الإسلامية",
];

type Trimester = { d1: string; d2: string; exam: string };
type SubjectGrade = { name: string; coeff: string; T1: Trimester; T2: Trimester; T3: Trimester };

const emptyTrimester = (): Trimester => ({ d1: "", d2: "", exam: "" });
const newSubject = (name = ""): SubjectGrade => ({
  name,
  coeff: "2",
  T1: emptyTrimester(),
  T2: emptyTrimester(),
  T3: emptyTrimester(),
});

function calcTrimester(t: Trimester): number | null {
  const d1 = parseFloat(t.d1);
  const d2 = parseFloat(t.d2);
  const exam = parseFloat(t.exam);
  if (isNaN(exam)) return null;
  const avgD = isNaN(d1) && isNaN(d2) ? null : ((isNaN(d1) ? 0 : d1) + (isNaN(d2) ? 0 : d2)) / (isNaN(d1) || isNaN(d2) ? 1 : 2);
  if (avgD === null) return exam;
  return (avgD + exam * 2) / 3;
}

function calcAnnual(subj: SubjectGrade): number | null {
  const t1 = calcTrimester(subj.T1);
  const t2 = calcTrimester(subj.T2);
  const t3 = calcTrimester(subj.T3);
  const valid = [t1, t2, t3].filter((v): v is number => v !== null);
  if (valid.length === 0) return null;
  return valid.reduce((a, b) => a + b, 0) / valid.length;
}

function gradeColor(g: number) {
  if (g >= 16) return "text-emerald-600";
  if (g >= 14) return "text-green-600";
  if (g >= 12) return "text-yellow-600";
  if (g >= 10) return "text-orange-500";
  return "text-red-500";
}

function gradeBadge(g: number) {
  if (g >= 16) return { label: "ممتاز", class: "bg-emerald-100 text-emerald-700" };
  if (g >= 14) return { label: "جيد جداً", class: "bg-green-100 text-green-700" };
  if (g >= 12) return { label: "جيد", class: "bg-yellow-100 text-yellow-700" };
  if (g >= 10) return { label: "مقبول", class: "bg-orange-100 text-orange-700" };
  return { label: "ضعيف", class: "bg-red-100 text-red-700" };
}

function TrimesterInput({ label, value, onChange }: { label: string; value: Trimester; onChange: (v: Trimester) => void }) {
  return (
    <div className="space-y-2">
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      <div className="grid grid-cols-3 gap-2">
        <div>
          <p className="text-[10px] text-muted-foreground mb-1">فرض 1</p>
          <Input className="h-9 text-center" placeholder="—" value={value.d1}
            onChange={(e) => onChange({ ...value, d1: e.target.value })} />
        </div>
        <div>
          <p className="text-[10px] text-muted-foreground mb-1">فرض 2</p>
          <Input className="h-9 text-center" placeholder="—" value={value.d2}
            onChange={(e) => onChange({ ...value, d2: e.target.value })} />
        </div>
        <div>
          <p className="text-[10px] text-muted-foreground mb-1">اختبار</p>
          <Input className="h-9 text-center font-medium" placeholder="—" value={value.exam}
            onChange={(e) => onChange({ ...value, exam: e.target.value })} />
        </div>
      </div>
      {(value.d1 || value.d2 || value.exam) && (() => {
        const r = calcTrimester(value);
        return r !== null ? (
          <p className="text-xs text-center font-medium">
            معدل الفصل: <span className={gradeColor(r)}>{r.toFixed(2)}/20</span>
          </p>
        ) : null;
      })()}
    </div>
  );
}

function SubjectRow({ subj, idx, onChange, onDelete }: {
  subj: SubjectGrade; idx: number;
  onChange: (v: SubjectGrade) => void; onDelete: () => void;
}) {
  const [open, setOpen] = useState(false);
  const annual = calcAnnual(subj);
  const badge = annual !== null ? gradeBadge(annual) : null;

  return (
    <Card className="border-border/60">
      <div className="p-4 flex items-center gap-3 cursor-pointer" onClick={() => setOpen(!open)}>
        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-sm shrink-0">
          {idx + 1}
        </div>
        <div className="flex-1 min-w-0">
          <Input
            className="h-8 border-none bg-transparent p-0 font-medium text-base focus-visible:ring-0"
            placeholder="اسم المادة"
            value={subj.name}
            onClick={(e) => e.stopPropagation()}
            onChange={(e) => onChange({ ...subj, name: e.target.value })}
          />
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <div className="flex items-center gap-1">
            <span className="text-xs text-muted-foreground">معامل</span>
            <Input
              className="h-7 w-12 text-center text-sm"
              value={subj.coeff}
              onClick={(e) => e.stopPropagation()}
              onChange={(e) => onChange({ ...subj, coeff: e.target.value })}
            />
          </div>
          {annual !== null && (
            <div className="text-right">
              <p className={cn("font-bold text-lg leading-none", gradeColor(annual))}>{annual.toFixed(2)}</p>
              <p className="text-[10px] text-muted-foreground">/ 20</p>
            </div>
          )}
          {badge && <Badge className={cn("text-xs shrink-0", badge.class)}>{badge.label}</Badge>}
          <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:text-destructive"
            onClick={(e) => { e.stopPropagation(); onDelete(); }}>
            <Trash2 className="w-3.5 h-3.5" />
          </Button>
          {open ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
        </div>
      </div>

      {open && (
        <CardContent className="pt-0 pb-4 border-t">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
            <TrimesterInput label="الفصل الأول" value={subj.T1}
              onChange={(v) => onChange({ ...subj, T1: v })} />
            <TrimesterInput label="الفصل الثاني" value={subj.T2}
              onChange={(v) => onChange({ ...subj, T2: v })} />
            <TrimesterInput label="الفصل الثالث" value={subj.T3}
              onChange={(v) => onChange({ ...subj, T3: v })} />
          </div>
        </CardContent>
      )}
    </Card>
  );
}

export default function GradesCalculator() {
  const [subjects, setSubjects] = useState<SubjectGrade[]>(
    SUBJECTS.slice(0, 4).map(newSubject)
  );

  const updateSubject = (idx: number, v: SubjectGrade) =>
    setSubjects((prev) => prev.map((s, i) => (i === idx ? v : s)));
  const deleteSubject = (idx: number) =>
    setSubjects((prev) => prev.filter((_, i) => i !== idx));
  const addSubject = (name = "") =>
    setSubjects((prev) => [...prev, newSubject(name)]);

  const calcGeneral = () => {
    let totalWeighted = 0, totalCoeff = 0;
    for (const s of subjects) {
      const ann = calcAnnual(s);
      const coeff = parseFloat(s.coeff) || 1;
      if (ann !== null) {
        totalWeighted += ann * coeff;
        totalCoeff += coeff;
      }
    }
    return totalCoeff > 0 ? totalWeighted / totalCoeff : null;
  };

  const general = calcGeneral();
  const generalBadge = general !== null ? gradeBadge(general) : null;
  const graded = subjects.filter((s) => calcAnnual(s) !== null).length;

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h1 className="text-3xl font-serif font-bold text-primary flex items-center gap-2">
          <Calculator className="w-7 h-7" />
          حساب المعدلات
        </h1>
        <p className="text-muted-foreground mt-1">النظام الجزائري — فروض + اختبارات — البكالوريا</p>
      </div>

      {general !== null && (
        <Card className="border-2 border-primary/30 bg-primary/5">
          <CardContent className="p-6 flex flex-col sm:flex-row items-center gap-6">
            <div className="text-center sm:text-right">
              <p className="text-sm text-muted-foreground mb-1">المعدل العام</p>
              <p className={cn("text-6xl font-bold", gradeColor(general))}>{general.toFixed(2)}</p>
              <p className="text-muted-foreground text-sm">/ 20</p>
            </div>
            <div className="flex-1 grid grid-cols-2 gap-4 text-center">
              <div>
                <p className="text-2xl font-bold text-foreground">{graded}</p>
                <p className="text-xs text-muted-foreground">مادة مُقيَّمة</p>
              </div>
              <div>
                {generalBadge && (
                  <Badge className={cn("text-sm px-3 py-1", generalBadge.class)}>{generalBadge.label}</Badge>
                )}
                <p className="text-xs text-muted-foreground mt-1">
                  {general >= 10 ? "✅ ناجح" : "❌ راسب"}
                </p>
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{subjects.length}</p>
                <p className="text-xs text-muted-foreground">مادة مُضافة</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">
                  {subjects.filter(s => { const a = calcAnnual(s); return a !== null && a >= 10; }).length}
                </p>
                <p className="text-xs text-muted-foreground">مادة ناجحة</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="space-y-3">
        {subjects.map((subj, idx) => (
          <SubjectRow
            key={idx}
            subj={subj}
            idx={idx}
            onChange={(v) => updateSubject(idx, v)}
            onDelete={() => deleteSubject(idx)}
          />
        ))}
      </div>

      <div className="flex flex-wrap gap-3">
        <Button onClick={() => addSubject()} variant="outline" className="gap-2">
          <Plus className="w-4 h-4" /> إضافة مادة
        </Button>
        <div className="flex flex-wrap gap-2">
          {SUBJECTS.filter(s => !subjects.find(x => x.name === s)).slice(0, 5).map((s) => (
            <Button key={s} size="sm" variant="ghost"
              className="text-xs bg-muted hover:bg-primary/10 hover:text-primary"
              onClick={() => addSubject(s)}>
              + {s}
            </Button>
          ))}
        </div>
      </div>

      <Card className="bg-muted/30 border-dashed">
        <CardContent className="p-4">
          <p className="text-sm font-medium mb-2 flex items-center gap-1">
            <TrendingUp className="w-4 h-4 text-primary" /> طريقة الحساب الجزائري:
          </p>
          <ul className="text-xs text-muted-foreground space-y-1 list-disc list-inside">
            <li>معدل الفصل = (متوسط الفروض + الاختبار × 2) ÷ 3</li>
            <li>المعدل السنوي للمادة = (ف1 + ف2 + ف3) ÷ 3</li>
            <li>المعدل العام = مجموع (معدل × معامل) ÷ مجموع المعاملات</li>
            <li>النجاح: المعدل العام ≥ 10/20</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
