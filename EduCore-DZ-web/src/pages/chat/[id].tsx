import { useState, useEffect, useRef } from "react";
import { useParams, Link } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { 
  useGetOpenaiConversation, 
  getGetOpenaiConversationQueryKey,
  useListOpenaiMessages,
  getListOpenaiMessagesQueryKey
} from "@workspace/api-client-react";
import { ArrowRight, Send, User, Bot, Loader2, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { cn, formatTime } from "@/lib/utils";

interface StreamMessage {
  id: number;
  role: string;
  content: string;
  isStreaming?: boolean;
}

export default function ChatRoom() {
  const params = useParams();
  const id = parseInt(params.id || "0", 10);
  const queryClient = useQueryClient();
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [streamingResponse, setStreamingResponse] = useState<string>("");
  
  const { data: conversation, isLoading: isLoadingConv } = useGetOpenaiConversation(id, { 
    query: { enabled: !!id, queryKey: getGetOpenaiConversationQueryKey(id) } 
  });
  
  const { data: serverMessages, isLoading: isLoadingMessages } = useListOpenaiMessages(id, {
    query: { enabled: !!id, queryKey: getListOpenaiMessagesQueryKey(id) }
  });

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [serverMessages, streamingResponse]);

  const handleSend = async () => {
    if (!input.trim() || !id || isSending) return;

    const contentToSend = input;
    setInput("");
    setIsSending(true);
    setStreamingResponse("");

    // Optimistically update UI
    const tempUserMessage = {
      id: Date.now(),
      conversationId: id,
      role: "user",
      content: contentToSend,
      createdAt: new Date().toISOString()
    };
    
    queryClient.setQueryData(getListOpenaiMessagesQueryKey(id), (old: any) => {
      return [...(old || []), tempUserMessage];
    });

    try {
      const response = await fetch(`/api/openai/conversations/${id}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: contentToSend }),
      });

      if (!response.body) throw new Error("No response body");

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      
      let fullResponse = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        
        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split("\n\n");
        
        for (const line of lines) {
          if (line.startsWith("data: ")) {
            try {
              const data = JSON.parse(line.slice(6));
              if (data.content) {
                fullResponse += data.content;
                setStreamingResponse(fullResponse);
              }
              if (data.done) {
                break;
              }
            } catch (e) {
              // Ignore parse errors from partial chunks
            }
          }
        }
      }

      // After streaming is done, invalidate to fetch real messages
      queryClient.invalidateQueries({ queryKey: getListOpenaiMessagesQueryKey(id) });
      setStreamingResponse("");
    } catch (error) {
      console.error("Failed to send message:", error);
    } finally {
      setIsSending(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  if (!id) return <div>Invalid ID</div>;

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] md:h-[calc(100vh-4rem)] max-h-[800px] bg-card rounded-xl border shadow-sm overflow-hidden relative">
      {/* Header */}
      <div className="p-4 border-b flex items-center gap-4 bg-card z-10">
        <Link href="/chat">
          <Button variant="ghost" size="icon" className="shrink-0 rounded-full">
            <ArrowRight className="w-5 h-5" />
          </Button>
        </Link>
        <div className="flex-1 min-w-0">
          {isLoadingConv ? (
            <Skeleton className="h-6 w-1/3 mb-1" />
          ) : (
            <h2 className="font-bold font-serif truncate text-lg">{conversation?.title}</h2>
          )}
          {isLoadingConv ? (
            <Skeleton className="h-4 w-1/4" />
          ) : conversation?.subject ? (
            <Badge variant="secondary" className="font-normal text-xs py-0.5 mt-1">
              <BookOpen className="w-3 h-3 ml-1" />
              {conversation.subject}
            </Badge>
          ) : null}
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6">
        {isLoadingMessages ? (
          <div className="space-y-6">
            {[1, 2].map((i) => (
              <div key={i} className={cn("flex gap-3", i % 2 === 0 ? "flex-row" : "flex-row-reverse")}>
                <Skeleton className="w-8 h-8 rounded-full shrink-0" />
                <div className={cn("max-w-[80%]", i % 2 === 0 ? "items-start" : "items-end")}>
                  <Skeleton className="h-16 w-48 rounded-2xl" />
                </div>
              </div>
            ))}
          </div>
        ) : serverMessages?.length === 0 && !streamingResponse ? (
          <div className="h-full flex flex-col items-center justify-center text-muted-foreground space-y-4">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center text-primary">
              <Bot className="w-8 h-8" />
            </div>
            <p>أهلاً بك! كيف يمكنني مساعدتك في دراستك اليوم؟</p>
          </div>
        ) : (
          <div className="space-y-6">
            {serverMessages?.map((msg) => (
              <div 
                key={msg.id} 
                className={cn(
                  "flex gap-3",
                  msg.role === "user" ? "flex-row-reverse" : "flex-row"
                )}
              >
                <div className={cn(
                  "w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-white mt-1",
                  msg.role === "user" ? "bg-secondary-foreground" : "bg-primary"
                )}>
                  {msg.role === "user" ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                </div>
                
                <div className={cn(
                  "max-w-[85%] md:max-w-[75%] rounded-2xl p-4 text-sm leading-relaxed whitespace-pre-wrap shadow-sm",
                  msg.role === "user" 
                    ? "bg-secondary text-secondary-foreground rounded-tl-none border-secondary-border border" 
                    : "bg-muted text-foreground rounded-tr-none border-muted-border border"
                )}>
                  {msg.content}
                  <div className={cn(
                    "text-[10px] mt-2 opacity-50",
                    msg.role === "user" ? "text-left" : "text-right"
                  )}>
                    {formatTime(msg.createdAt)}
                  </div>
                </div>
              </div>
            ))}

            {streamingResponse && (
              <div className="flex gap-3 flex-row">
                <div className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-white mt-1 bg-primary">
                  <Bot className="w-4 h-4" />
                </div>
                <div className="max-w-[85%] md:max-w-[75%] rounded-2xl p-4 text-sm leading-relaxed whitespace-pre-wrap shadow-sm bg-muted text-foreground rounded-tr-none border-muted-border border">
                  {streamingResponse}
                  <span className="inline-block w-1.5 h-4 ml-1 align-middle bg-primary animate-pulse" />
                </div>
              </div>
            )}
            
            <div ref={messagesEndRef} className="h-1" />
          </div>
        )}
      </div>

      {/* Input */}
      <div className="p-3 border-t bg-card">
        <div className="relative flex items-end gap-2 max-w-4xl mx-auto">
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="اكتب رسالتك هنا..."
            className="min-h-[50px] max-h-[150px] resize-none py-3 pr-4 pl-12 rounded-xl bg-muted/50 border-muted-border focus-visible:ring-primary"
            disabled={isSending}
            dir="rtl"
          />
          <Button 
            size="icon" 
            className="absolute left-2 bottom-2 rounded-lg h-8 w-8"
            onClick={handleSend}
            disabled={!input.trim() || isSending}
          >
            {isSending && !streamingResponse ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}