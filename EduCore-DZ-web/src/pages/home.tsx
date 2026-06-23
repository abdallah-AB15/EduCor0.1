import { Link } from "wouter";
import { useGetStatsSummary } from "@workspace/api-client-react";
import { MessageSquare, BookOpen, Library, Activity, ArrowLeft, Calculator, Target, Zap, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDate } from "@/lib/utils";
import PomodoroTimer from "@/components/pomodoro";

export default function Home() {
  const { data: stats, isLoading } = useGetStatsSummary();

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <section className="flex flex-col gap-2">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-primary flex items-center justify-center text-primary-foreground font-bold text-lg">E</div>
          <div>
            <h1 className="text-3xl font-serif font-bold text-primary">EduCore DZ</h1>
            <p className="text-sm text-muted-foreground">تعلم بذكاء، تفوق بثقة 🇩🇿</p>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { href: "/chat", icon: MessageSquare, label: "محادثة جديدة", desc: "اسأل مساعدك الذكي", color: "bg-primary/5 border-primary/10 hover:border-primary/30" },
          { href: "/studyplans", icon: BookOpen, label: "خطة دراسية", desc: "نظم وقتك بذكاء", color: "bg-secondary/10 border-secondary/20 hover:border-secondary/40" },
          { href: "/grades", icon: Calculator, label: "حساب المعدل", desc: "احسب معدلك السنوي", color: "bg-purple-50 border-purple-200 hover:border-purple-400" },
          { href: "/goals", icon: Target, label: "الأهداف", desc: "تتبع تقدمك اليومي", color: "bg-amber-50 border-amber-200 hover:border-amber-400" },
        ].map(({ href, icon: Icon, label, desc, color }) => (
          <Link key={href} href={href}>
            <Card className={`cursor-pointer transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${color}`}>
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2">
                  <Icon className="w-4 h-4" />
                  {label}
                </CardTitle>
                <CardDescription className="text-xs">{desc}</CardDescription>
              </CardHeader>
              <CardContent>
                <Button size="sm" variant="ghost" className="gap-1 p-0 h-auto text-xs">
                  ابدأ الآن <ArrowLeft className="w-3 h-3" />
                </Button>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <section>
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2"><TrendingUp className="w-5 h-5 text-primary" />إحصائياتك</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Card>
                <CardContent className="p-6 flex items-center gap-4">
                  <div className="p-3 rounded-full bg-primary/10 text-primary">
                    <MessageSquare className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">المحادثات</p>
                    {isLoading ? <Skeleton className="h-8 w-16 mt-1" /> : <p className="text-2xl font-bold">{stats?.totalConversations || 0}</p>}
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6 flex items-center gap-4">
                  <div className="p-3 rounded-full bg-secondary/20 text-secondary-foreground">
                    <BookOpen className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">خطط الدراسة</p>
                    {isLoading ? <Skeleton className="h-8 w-16 mt-1" /> : <p className="text-2xl font-bold">{stats?.totalStudyPlans || 0}</p>}
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6 flex items-center gap-4">
                  <div className="p-3 rounded-full bg-accent text-accent-foreground">
                    <Library className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">المواد</p>
                    {isLoading ? <Skeleton className="h-8 w-16 mt-1" /> : <p className="text-2xl font-bold">{stats?.totalSubjects || 0}</p>}
                  </div>
                </CardContent>
              </Card>
            </div>
          </section>

          <section>
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2"><Activity className="w-5 h-5 text-primary" />آخر النشاطات</h2>
            <Card>
              <CardContent className="p-0">
                {isLoading ? (
                  <div className="divide-y">
                    {[1, 2, 3].map(i => (
                      <div key={i} className="p-4 flex gap-4">
                        <Skeleton className="w-10 h-10 rounded-full" />
                        <div className="space-y-2 flex-1">
                          <Skeleton className="h-4 w-1/3" />
                          <Skeleton className="h-3 w-1/4" />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : !stats?.recentActivity || stats.recentActivity.length === 0 ? (
                  <div className="p-8 text-center text-muted-foreground">
                    <Zap className="w-10 h-10 mx-auto mb-3 opacity-30" />
                    لا يوجد نشاطات حديثة. ابدأ محادثة جديدة!
                  </div>
                ) : (
                  <div className="divide-y">
                    {stats.recentActivity.map((activity, i) => (
                      <div key={i} className="p-4 flex items-start gap-4">
                        <div className="p-2 rounded-full bg-muted mt-1">
                          <Activity className="w-4 h-4 text-muted-foreground" />
                        </div>
                        <div>
                          <p className="font-medium">{activity.title}</p>
                          <div className="flex items-center gap-2 mt-1 text-sm text-muted-foreground">
                            <span>{activity.type === "conversation" ? "محادثة" : "خطة دراسية"}</span>
                            <span>•</span>
                            <span>{formatDate(activity.createdAt)}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </section>
        </div>

        <div className="space-y-4">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-primary" />
            مؤقت الدراسة
          </h2>
          <PomodoroTimer />

          <Card className="bg-gradient-to-br from-primary/5 to-secondary/10 border-primary/20">
            <CardContent className="p-4 text-center space-y-2">
              <p className="text-2xl font-bold">🇩🇿</p>
              <p className="font-bold text-primary">EduCore DZ</p>
              <p className="text-xs text-muted-foreground">المنهاج الجزائري الرسمي</p>
              <p className="text-xs text-muted-foreground">من الأولى ثانوي إلى البكالوريا</p>
              <Link href="/subjects">
                <Button size="sm" variant="outline" className="w-full mt-2 text-xs gap-1">
                  <Library className="w-3 h-3" />
                  تصفح المواد الدراسية
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
