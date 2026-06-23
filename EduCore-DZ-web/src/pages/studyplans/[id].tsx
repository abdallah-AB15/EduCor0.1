import { useParams, Link, useLocation } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { 
  useGetStudyPlan, 
  getGetStudyPlanQueryKey,
  useDeleteStudyPlan,
  getListStudyPlansQueryKey
} from "@workspace/api-client-react";
import { ArrowRight, Calendar, Clock, BookOpen, Trash2, CalendarDays } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent } from "@/components/ui/card";
import { formatDate } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

export default function StudyPlanDetail() {
  const params = useParams();
  const id = parseInt(params.id || "0", 10);
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const { data: plan, isLoading } = useGetStudyPlan(id, { 
    query: { enabled: !!id, queryKey: getGetStudyPlanQueryKey(id) } 
  });

  const deletePlan = useDeleteStudyPlan();

  const handleDelete = () => {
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
            setLocation("/studyplans");
          }
        }
      );
    }
  };

  if (!id) return <div>Invalid ID</div>;

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <Link href="/studyplans">
          <Button variant="ghost" className="gap-2 text-muted-foreground hover:text-foreground">
            <ArrowRight className="w-4 h-4" />
            العودة للخطط
          </Button>
        </Link>
        <Button 
          variant="ghost" 
          size="sm"
          className="text-destructive hover:text-destructive hover:bg-destructive/10"
          onClick={handleDelete}
        >
          <Trash2 className="w-4 h-4 mr-2" />
          حذف الخطة
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-8">
          <Skeleton className="h-12 w-3/4" />
          <div className="flex gap-4">
            <Skeleton className="h-8 w-24" />
            <Skeleton className="h-8 w-32" />
            <Skeleton className="h-8 w-24" />
          </div>
          <Skeleton className="h-[400px] w-full mt-8 rounded-xl" />
        </div>
      ) : plan ? (
        <>
          <div className="space-y-4">
            <h1 className="text-3xl md:text-4xl font-serif font-bold text-foreground leading-tight">
              {plan.title}
            </h1>
            
            <div className="flex flex-wrap items-center gap-3 text-sm">
              <span className="inline-flex items-center gap-1.5 bg-primary/10 text-primary px-3 py-1.5 rounded-lg font-medium">
                <BookOpen className="w-4 h-4" /> {plan.subject}
              </span>
              <span className="inline-flex items-center gap-1.5 bg-secondary/20 text-secondary-foreground px-3 py-1.5 rounded-lg font-medium">
                <Clock className="w-4 h-4" /> {plan.durationWeeks} أسابيع
              </span>
              <span className="inline-flex items-center gap-1.5 bg-muted text-foreground px-3 py-1.5 rounded-lg font-medium">
                <Calendar className="w-4 h-4" /> {plan.gradeLevel}
              </span>
              <span className="inline-flex items-center gap-1.5 text-muted-foreground ml-auto pr-2 border-r">
                <CalendarDays className="w-4 h-4" /> تم الإنشاء: {formatDate(plan.createdAt)}
              </span>
            </div>
          </div>

          <Card className="border-border/50 shadow-sm mt-8 overflow-hidden">
            <div className="h-2 w-full bg-primary/20"></div>
            <CardContent className="p-6 md:p-8">
              <div className="prose prose-sm md:prose-base dark:prose-invert max-w-none prose-p:leading-relaxed prose-headings:font-serif prose-headings:text-primary">
                {/* Process line breaks simply since we don't have a markdown parser */}
                {plan.content.split('\n').map((paragraph, idx) => (
                  paragraph.trim() ? (
                    <p key={idx} className="mb-4 text-foreground/90 whitespace-pre-wrap">
                      {paragraph}
                    </p>
                  ) : <br key={idx} />
                ))}
              </div>
            </CardContent>
          </Card>
        </>
      ) : (
        <div className="text-center py-20 text-muted-foreground">
          لم يتم العثور على الخطة
        </div>
      )}
    </div>
  );
}