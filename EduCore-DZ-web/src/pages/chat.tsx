import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { useListOpenaiConversations, useCreateOpenaiConversation, useDeleteOpenaiConversation, getListOpenaiConversationsQueryKey } from "@workspace/api-client-react";
import { MessageSquare, Plus, Trash2, Search, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { formatDate } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

const createSchema = z.object({
  title: z.string().min(3, "العنوان يجب أن يكون 3 أحرف على الأقل"),
  subject: z.string().optional(),
});

export default function ChatList() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const { data: conversations, isLoading } = useListOpenaiConversations();
  const createConversation = useCreateOpenaiConversation();
  const deleteConversation = useDeleteOpenaiConversation();

  const form = useForm<z.infer<typeof createSchema>>({
    resolver: zodResolver(createSchema),
    defaultValues: {
      title: "",
      subject: "",
    },
  });

  const onSubmit = (values: z.infer<typeof createSchema>) => {
    createConversation.mutate(
      { data: values },
      {
        onSuccess: (newConv) => {
          queryClient.invalidateQueries({ queryKey: getListOpenaiConversationsQueryKey() });
          setIsCreateOpen(false);
          form.reset();
          setLocation(`/chat/${newConv.id}`);
        },
        onError: () => {
          toast({
            title: "خطأ",
            description: "حدث خطأ أثناء إنشاء المحادثة",
            variant: "destructive",
          });
        },
      }
    );
  };

  const handleDelete = (e: React.MouseEvent, id: number) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (confirm("هل أنت متأكد من حذف هذه المحادثة؟")) {
      deleteConversation.mutate(
        { id },
        {
          onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: getListOpenaiConversationsQueryKey() });
            toast({
              title: "تم الحذف",
              description: "تم حذف المحادثة بنجاح",
            });
          }
        }
      );
    }
  };

  const filteredConversations = conversations?.filter((c) => 
    c.title.toLowerCase().includes(search.toLowerCase()) || 
    (c.subject && c.subject.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-serif font-bold text-primary">المحادثات</h1>
          <p className="text-muted-foreground mt-1">تحدث مع مساعدك الدراسي حول أي موضوع</p>
        </div>

        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button className="w-full sm:w-auto shrink-0">
              <Plus className="w-4 h-4 mr-2" />
              محادثة جديدة
            </Button>
          </DialogTrigger>
          <DialogContent dir="rtl">
            <DialogHeader>
              <DialogTitle>إنشاء محادثة جديدة</DialogTitle>
              <DialogDescription>
                ابدأ محادثة جديدة مع مساعدك الدراسي. يمكنك تحديد مادة معينة إذا أردت.
              </DialogDescription>
            </DialogHeader>
            
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>عنوان المحادثة</FormLabel>
                      <FormControl>
                        <Input placeholder="مثال: أسئلة في الدوال الأسية" {...field} />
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
                      <FormLabel>المادة (اختياري)</FormLabel>
                      <FormControl>
                        <Input placeholder="مثال: الرياضيات" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <DialogFooter>
                  <Button type="submit" disabled={createConversation.isPending}>
                    {createConversation.isPending ? "جاري الإنشاء..." : "إنشاء وبدء المحادثة"}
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
          placeholder="ابحث في المحادثات..." 
          className="pr-10"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i} className="border-border/50">
              <CardHeader className="pb-2">
                <Skeleton className="h-6 w-3/4 mb-2" />
                <Skeleton className="h-4 w-1/2" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-4 w-1/4 mt-4" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : filteredConversations && filteredConversations.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredConversations.map((conv, i) => (
            <Link key={conv.id} href={`/chat/${conv.id}`}>
              <Card 
                className="cursor-pointer border-border/50 hover-elevate transition-all duration-300 h-full flex flex-col group"
                style={{ animationDelay: `${i * 50}ms` }}
              >
                <CardHeader className="pb-2 flex-1">
                  <div className="flex justify-between items-start gap-4">
                    <CardTitle className="text-lg line-clamp-2 leading-tight group-hover:text-primary transition-colors">
                      {conv.title}
                    </CardTitle>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-8 w-8 text-muted-foreground hover:text-destructive shrink-0 -mt-1 -mr-2"
                      onClick={(e) => handleDelete(e, conv.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                  {conv.subject && (
                    <CardDescription className="flex items-center gap-1.5 mt-2 text-primary/80 font-medium">
                      <BookOpen className="w-3.5 h-3.5" />
                      {conv.subject}
                    </CardDescription>
                  )}
                </CardHeader>
                <CardFooter className="pt-2 border-t mt-auto text-xs text-muted-foreground flex items-center justify-between">
                  <span>آخر تحديث</span>
                  <span className="font-mono text-[10px]">{formatDate(conv.createdAt)}</span>
                </CardFooter>
              </Card>
            </Link>
          ))}
        </div>
      ) : (
        <div className="text-center py-16 border rounded-xl bg-card/50">
          <MessageSquare className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
          <h3 className="text-lg font-medium mb-2">لا يوجد محادثات</h3>
          <p className="text-muted-foreground mb-6">
            {search ? "لم يتم العثور على محادثات تطابق بحثك" : "ابدأ محادثة جديدة للحصول على مساعدة في دراستك"}
          </p>
          {!search && (
            <Button onClick={() => setIsCreateOpen(true)}>
              <Plus className="w-4 h-4 mr-2" />
              محادثة جديدة
            </Button>
          )}
        </div>
      )}
    </div>
  );
}