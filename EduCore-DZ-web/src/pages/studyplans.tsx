import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { 
  useListStudyPlans, 
  useCreateStudyPlan, 
  useDeleteStudyPlan, 
  getListStudyPlansQueryKey 
} from "@workspace/api-client-react";
import { BookOpen, Plus, Trash2, Calendar, Clock, FileText, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { formatDate } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

const createSchema = z.object({
  title: z.string().min(3, "العنوان يجب أن يكون 3 أحرف على الأقل"),
  subject: z.string().min(2, "اختر المادة"),
  gradeLevel: z.string().min(1, "اختر المستوى"),
  durationWeeks: z.coerce.number().min(1).max(52),
  content: z.string().min(10, "تفاصيل الخطة قصيرة جداً"),
});

export default function StudyPlansList() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const { data: studyPlans, isLoading } = useListStudyPlans();
  const createPlan = useCreateStudyPlan();
  const deletePlan = useDeleteStudyPlan();

  const form = useForm<z.infer<typeof createSchema>>({
    resolver: zodResolver(createSchema),
    defaultValues: {
      title: "",
      subject: "",
      gradeLevel: "",
      durationWeeks: 4,
      content: "",
    },
  });

  const onSubmit = (values: z.infer<typeof createSchema>) => {
    createPlan.mutate(
      { data: values },
      {
        onSuccess: (newPlan) => {
          queryClient.invalidateQueries({ queryKey: getListStudyPlansQueryKey() });
          setIsCreateOpen(false);
          form.reset();
          setLocation(`/studyplans/${newPlan.id}`);
        },
        onError: () => {
          toast({
            title: "خطأ",
            description: "حدث خطأ أثناء إنشاء الخطة",
            variant: "destructive",
          });
        },
      }
    );
  };

  const handleDelete = (e: React.MouseEvent, id: number) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (confirm("هل أنت متأكد من حذف هذه الخطة؟")) {
      deletePlan.mutate(
        { id },
        {
          onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: getListStudyPlansQueryKey() });
            toast({
              title: "تم الحذف",
              description: "تم حذف الخطة بنجاح",
            });
          }
        }
      );
    }
  };

  const filteredPlans = studyPlans?.filter((p) => 
    p.title.toLowerCase().includes(search.toLowerCase()) || 
    p.subject.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-serif font-bold text-primary">خطط الدراسة</h1>
          <p className="text-muted-foreground mt-1">نظم وقتك واستعد للامتحانات بخطط مدروسة</p>
        </div>

        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button className="w-full sm:w-auto shrink-0 bg-secondary text-secondary-foreground hover:bg-secondary/90">
              <Plus className="w-4 h-4 mr-2" />
              خطة جديدة
            </Button>
          </DialogTrigger>
          <DialogContent dir="rtl" className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>إنشاء خطة دراسية جديدة</DialogTitle>
              <DialogDescription>
                قم بإعداد خطة دراسية منظمة لمساعدتك في التحضير الجيد
              </DialogDescription>
            </DialogHeader>
            
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="title"
                    render={({ field }) => (
                      <FormItem className="md:col-span-2">
                        <FormLabel>عنوان الخطة</FormLabel>
                        <FormControl>
                          <Input placeholder="مثال: التحضير لامتحان البكالوريا في الرياضيات" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="subject"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>المادة</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="اختر المادة" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent dir="rtl">
                            <SelectItem value="الرياضيات">الرياضيات</SelectItem>
                            <SelectItem value="الفيزياء">الفيزياء</SelectItem>
                            <SelectItem value="العلوم الطبيعية">العلوم الطبيعية</SelectItem>
                            <SelectItem value="الأدب العربي">الأدب العربي</SelectItem>
                            <SelectItem value="الفلسفة">الفلسفة</SelectItem>
                            <SelectItem value="التاريخ والجغرافيا">التاريخ والجغرافيا</SelectItem>
                            <SelectItem value="العلوم الإسلامية">العلوم الإسلامية</SelectItem>
                            <SelectItem value="اللغة الإنجليزية">اللغة الإنجليزية</SelectItem>
                            <SelectItem value="اللغة الفرنسية">اللغة الفرنسية</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="gradeLevel"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>المستوى</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="اختر المستوى" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent dir="rtl">
                            <SelectItem value="السنة الأولى ثانوي">السنة الأولى ثانوي</SelectItem>
                            <SelectItem value="السنة الثانية ثانوي">السنة الثانية ثانوي</SelectItem>
                            <SelectItem value="السنة الثالثة ثانوي (بكالوريا)">السنة الثالثة ثانوي (بكالوريا)</SelectItem>
                            <SelectItem value="السنة الرابعة متوسط (بيام)">السنة الرابعة متوسط (بيام)</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="durationWeeks"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>المدة (بالأسابيع)</FormLabel>
                        <FormControl>
                          <Input type="number" min={1} max={52} {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="content"
                    render={({ field }) => (
                      <FormItem className="md:col-span-2">
                        <FormLabel>تفاصيل الخطة</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="اكتب تفاصيل الخطة هنا... (الأهداف، الجدول الزمني، المراجع)" 
                            className="min-h-[150px]"
                            {...field} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <DialogFooter className="mt-6">
                  <Button type="submit" disabled={createPlan.isPending} className="bg-secondary text-secondary-foreground hover:bg-secondary/90">
                    {createPlan.isPending ? "جاري الإنشاء..." : "إنشاء الخطة"}
                  </Button>
                </DialogFooter>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="relative">
        <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input 
          placeholder="ابحث في الخطط..." 
          className="pr-10"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i} className="border-border/50">
              <CardHeader>
                <Skeleton className="h-6 w-3/4 mb-2" />
                <div className="flex gap-2">
                  <Skeleton className="h-5 w-20 rounded-md" />
                  <Skeleton className="h-5 w-24 rounded-md" />
                </div>
              </CardHeader>
              <CardContent>
                <Skeleton className="h-16 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : filteredPlans && filteredPlans.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredPlans.map((plan, i) => (
            <Link key={plan.id} href={`/studyplans/${plan.id}`}>
              <Card 
                className="cursor-pointer border-border/50 hover-elevate transition-all duration-300 h-full flex flex-col group overflow-hidden"
                style={{ animationDelay: `${i * 50}ms` }}
              >
                <div className="h-2 w-full bg-secondary"></div>
                <CardHeader className="pb-2 flex-1">
                  <div className="flex justify-between items-start gap-4">
                    <CardTitle className="text-xl line-clamp-2 group-hover:text-primary transition-colors">
                      {plan.title}
                    </CardTitle>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-8 w-8 text-muted-foreground hover:text-destructive shrink-0 -mt-1 -mr-2"
                      onClick={(e) => handleDelete(e, plan.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-2 mt-3">
                    <span className="inline-flex items-center gap-1 bg-primary/10 text-primary px-2.5 py-1 rounded-md text-xs font-medium">
                      <BookOpen className="w-3 h-3" /> {plan.subject}
                    </span>
                    <span className="inline-flex items-center gap-1 bg-muted text-muted-foreground px-2.5 py-1 rounded-md text-xs font-medium">
                      <Clock className="w-3 h-3" /> {plan.durationWeeks} أسابيع
                    </span>
                    <span className="inline-flex items-center gap-1 bg-accent text-accent-foreground px-2.5 py-1 rounded-md text-xs font-medium">
                      <Calendar className="w-3 h-3" /> {plan.gradeLevel}
                    </span>
                  </div>
                </CardHeader>
                <CardContent className="py-4 border-t border-border/50 mt-4">
                  <p className="text-sm text-muted-foreground line-clamp-2">
                    {plan.content}
                  </p>
                </CardContent>
                <CardFooter className="pt-0 pb-4 text-xs text-muted-foreground flex items-center gap-1">
                  <FileText className="w-3 h-3" /> تم الإنشاء: {formatDate(plan.createdAt)}
                </CardFooter>
              </Card>
            </Link>
          ))}
        </div>
      ) : (
        <div className="text-center py-16 border rounded-xl bg-card/50">
          <BookOpen className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
          <h3 className="text-lg font-medium mb-2">لا يوجد خطط دراسية</h3>
          <p className="text-muted-foreground mb-6">
            {search ? "لم يتم العثور على خطط تطابق بحثك" : "أنشئ خطة دراسية لتنظيم وقتك والتحضير للامتحانات"}
          </p>
          {!search && (
            <Button onClick={() => setIsCreateOpen(true)} className="bg-secondary text-secondary-foreground hover:bg-secondary/90">
              <Plus className="w-4 h-4 mr-2" />
              خطة جديدة
            </Button>
          )}
        </div>
      )}
    </div>
  );
}