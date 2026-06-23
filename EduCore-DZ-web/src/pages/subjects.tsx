import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { 
  useListSubjects,
  useListSubjectTopics,
  useCreateOpenaiConversation,
  getListSubjectsQueryKey,
  getListSubjectTopicsQueryKey,
  getListOpenaiConversationsQueryKey
} from "@workspace/api-client-react";
import { BookOpen, Library, Search, ChevronDown, MessageSquare, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";

export default function SubjectsBrowser() {
  const [, setLocation] = useLocation();
  const [search, setSearch] = useState("");
  const queryClient = useQueryClient();
  
  const { data: subjects, isLoading: isLoadingSubjects } = useListSubjects();
  const createConversation = useCreateOpenaiConversation();

  const handleStartChat = (subjectName: string, topicName?: string) => {
    const title = topicName ? `مراجعة ${topicName}` : `مراجعة ${subjectName}`;
    
    createConversation.mutate(
      { data: { title, subject: subjectName } },
      {
        onSuccess: (newConv) => {
          queryClient.invalidateQueries({ queryKey: getListOpenaiConversationsQueryKey() });
          setLocation(`/chat/${newConv.id}`);
        }
      }
    );
  };

  const filteredSubjects = subjects?.filter((s) => 
    s.nameAr.toLowerCase().includes(search.toLowerCase()) ||
    s.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-serif font-bold text-primary">المواد الدراسية</h1>
          <p className="text-muted-foreground mt-1">تصفح المناهج الجزائرية واطلب المساعدة في أي موضوع</p>
        </div>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input 
          placeholder="ابحث عن مادة..." 
          className="pr-10 bg-card"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {isLoadingSubjects ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Card key={i} className="border-border/50">
              <CardContent className="p-6 flex items-start gap-4">
                <Skeleton className="w-12 h-12 rounded-lg" />
                <div className="space-y-2 flex-1">
                  <Skeleton className="h-6 w-3/4" />
                  <Skeleton className="h-4 w-1/2" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredSubjects?.map((subject, i) => (
            <SubjectCard 
              key={subject.id} 
              subject={subject} 
              delay={i * 50} 
              onStartChat={handleStartChat}
              isCreatingChat={createConversation.isPending}
            />
          ))}
        </div>
      )}
      
      {filteredSubjects?.length === 0 && (
        <div className="text-center py-16">
          <Library className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
          <h3 className="text-lg font-medium">لم يتم العثور على المادة</h3>
          <p className="text-muted-foreground">جرب البحث بكلمات أخرى</p>
        </div>
      )}
    </div>
  );
}

function SubjectCard({ subject, delay, onStartChat, isCreatingChat }: any) {
  const { data: topics, isLoading } = useListSubjectTopics(subject.id, {
    query: { enabled: true, queryKey: getListSubjectTopicsQueryKey(subject.id) }
  });

  return (
    <Card 
      className="border-border/50 shadow-sm overflow-hidden flex flex-col"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="p-6 bg-card border-b flex items-start gap-4">
        <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary shrink-0 text-2xl">
          {subject.icon}
        </div>
        <div className="flex-1">
          <h3 className="font-bold text-lg font-serif">{subject.nameAr}</h3>
          <p className="text-sm text-muted-foreground font-mono">{subject.name}</p>
          <Badge variant="secondary" className="mt-2 text-[10px] font-normal">
            {subject.gradeLevel}
          </Badge>
        </div>
      </div>
      
      <div className="flex-1 p-4 bg-muted/30">
        <Accordion type="single" collapsible className="w-full">
          <AccordionItem value="topics" className="border-none">
            <AccordionTrigger className="py-2 text-sm font-medium hover:no-underline">
              عرض المواضيع ({topics?.length || 0})
            </AccordionTrigger>
            <AccordionContent>
              {isLoading ? (
                <div className="space-y-2 mt-2">
                  <Skeleton className="h-8 w-full" />
                  <Skeleton className="h-8 w-full" />
                </div>
              ) : topics?.length > 0 ? (
                <div className="space-y-2 mt-2">
                  {topics.map((topic: any) => (
                    <div key={topic.id} className="flex items-center justify-between p-2 rounded-md bg-card border text-sm hover:border-primary/50 transition-colors">
                      <span className="truncate pr-2">{topic.nameAr}</span>
                      <Button 
                        size="sm" 
                        variant="ghost" 
                        className="h-7 px-2 text-primary hover:text-primary hover:bg-primary/10 shrink-0"
                        onClick={() => onStartChat(subject.nameAr, topic.nameAr)}
                        disabled={isCreatingChat}
                      >
                        <MessageSquare className="w-3.5 h-3.5 mr-1" />
                        اسأل
                      </Button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-4 text-sm text-muted-foreground">
                  لا يوجد مواضيع متاحة
                </div>
              )}
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </div>

      <div className="p-4 bg-card border-t mt-auto">
        <Button 
          className="w-full bg-primary/10 text-primary hover:bg-primary hover:text-white transition-colors" 
          variant="ghost"
          onClick={() => onStartChat(subject.nameAr)}
          disabled={isCreatingChat}
        >
          {isCreatingChat ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <MessageSquare className="w-4 h-4 mr-2" />}
          محادثة عامة في المادة
        </Button>
      </div>
    </Card>
  );
}