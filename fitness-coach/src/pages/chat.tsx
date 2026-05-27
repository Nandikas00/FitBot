import { useState, useRef, useEffect } from "react";
import { format } from "date-fns";
import ReactMarkdown from "react-markdown";
import { useToast } from "@/hooks/use-toast";
import { Button, Input } from "@/components/ui-components";
import { Send, Plus, Trash2, Bot, User, Loader2, MessageSquare } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  useListOpenaiConversations, 
  useCreateOpenaiConversation,
  useGetOpenaiConversation,
  useDeleteOpenaiConversation,
  useGetUserProfile,
  getListOpenaiConversationsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useChatStream } from "@/hooks/use-chat-stream";

export default function Chat() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [activeId, setActiveId] = useState<number | null>(null);
  const [input, setInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // API Hooks
  const { data: profile } = useGetUserProfile({ query: { retry: false } });
  const { data: conversations, isLoading: isConversationsLoading } = useListOpenaiConversations();
  const createMutation = useCreateOpenaiConversation();
  const deleteMutation = useDeleteOpenaiConversation();
  
  // Current Conversation
  const { data: currentConversation, isLoading: isChatLoading } = useGetOpenaiConversation(
    activeId as number, 
    { query: { enabled: !!activeId } }
  );

  // Streaming Hook
  const { sendMessage, isStreaming, streamingMessage } = useChatStream(activeId ?? undefined);

  // Auto-scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [currentConversation?.messages, streamingMessage]);

  // Set initial active chat
  useEffect(() => {
    if (conversations?.length && !activeId) {
      setActiveId(conversations[0].id);
    }
  }, [conversations, activeId]);

  const handleCreate = () => {
    createMutation.mutate(
      { data: { title: `Workout Plan - ${format(new Date(), 'MMM d')}` } },
      {
        onSuccess: (newChat) => {
          queryClient.invalidateQueries({ queryKey: getListOpenaiConversationsQueryKey() });
          setActiveId(newChat.id);
        }
      }
    );
  };

  const handleDelete = (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    deleteMutation.mutate({ id }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListOpenaiConversationsQueryKey() });
        if (activeId === id) setActiveId(null);
        toast({ title: "Conversation deleted" });
      }
    });
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isStreaming || !activeId) return;

    const userText = input;
    setInput("");

    // Optimistically add the user message locally (Optional, but makes it feel faster)
    queryClient.setQueryData(
      [`/api/openai/conversations/${activeId}`],
      (old: any) => {
        if (!old) return old;
        return {
          ...old,
          messages: [
            ...old.messages,
            { id: Date.now(), role: "user", content: userText, createdAt: new Date().toISOString() }
          ]
        };
      }
    );

    // If it's the very first message, construct the system context
    let profileContext = "";
    if (currentConversation?.messages?.length === 0 && profile) {
      profileContext = `[SYSTEM CONTEXT: The user is a ${profile.age || 'unknown'} year old. Fitness Goal: ${profile.fitnessGoal.replace('_', ' ')}. Level: ${profile.fitnessLevel}. They can workout ${profile.workoutDaysPerWeek} days/week for ${profile.preferredWorkoutDuration} mins/session. Use this to personalize your response. Do not explicitly mention reading this context unless relevant.]`;
    }

    await sendMessage(userText, profileContext);
  };

  return (
    <div className="flex-1 flex h-full overflow-hidden bg-background">
      
      {/* Sidebar List */}
      <div className="w-80 flex-shrink-0 border-r border-border bg-card/30 flex flex-col hidden md:flex">
        <div className="p-4 border-b border-border/50">
          <Button 
            onClick={handleCreate} 
            className="w-full gap-2 font-display" 
            disabled={createMutation.isPending}
          >
            {createMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
            New Session
          </Button>
        </div>
        
        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {isConversationsLoading ? (
            <div className="flex justify-center p-4"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>
          ) : conversations?.length === 0 ? (
            <div className="text-center p-4 text-sm text-muted-foreground">No conversations yet</div>
          ) : (
            conversations?.map((conv) => (
              <button
                key={conv.id}
                onClick={() => setActiveId(conv.id)}
                className={`w-full text-left px-3 py-3 rounded-lg transition-all flex items-center justify-between group ${
                  activeId === conv.id 
                    ? "bg-primary/15 text-white border border-primary/20" 
                    : "text-muted-foreground hover:bg-white/5 hover:text-white border border-transparent"
                }`}
              >
                <div className="truncate flex-1">
                  <div className="font-medium text-sm truncate">{conv.title}</div>
                  <div className="text-xs opacity-60">{format(new Date(conv.createdAt), "MMM d, yyyy")}</div>
                </div>
                <button 
                  onClick={(e) => handleDelete(conv.id, e)}
                  className="opacity-0 group-hover:opacity-100 p-1.5 hover:bg-destructive/20 hover:text-destructive rounded text-muted-foreground transition-all"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </button>
            ))
          )}
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col min-w-0 bg-gradient-to-b from-background to-card/50 relative">
        {activeId && currentConversation ? (
          <>
            {/* Header */}
            <div className="h-14 border-b border-border flex items-center px-6 bg-card/50 backdrop-blur-sm sticky top-0 z-10 flex-shrink-0">
              <h2 className="font-display font-semibold flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-primary" /> {currentConversation.title}
              </h2>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6">
              {currentConversation.messages.map((msg, idx) => (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  key={msg.id || idx} 
                  className={`flex gap-4 max-w-4xl mx-auto ${msg.role === "user" ? "flex-row-reverse" : "flex-row"}`}
                >
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 shadow-lg ${
                    msg.role === "user" 
                      ? "bg-gradient-to-br from-white/20 to-white/5" 
                      : "bg-gradient-to-br from-primary to-primary/60 shadow-primary/20"
                  }`}>
                    {msg.role === "user" ? <User className="w-5 h-5 text-white" /> : <Bot className="w-5 h-5 text-white" />}
                  </div>
                  
                  <div className={`flex flex-col ${msg.role === "user" ? "items-end" : "items-start"} max-w-[80%]`}>
                    <div className={`px-5 py-3.5 rounded-2xl ${
                      msg.role === "user" 
                        ? "bg-secondary text-white rounded-tr-sm border border-white/5" 
                        : "bg-card glass-panel text-card-foreground rounded-tl-sm prose prose-invert prose-p:leading-relaxed prose-pre:bg-black/50 prose-pre:border prose-pre:border-white/10"
                    }`}>
                      {msg.role === "user" ? (
                        <div className="whitespace-pre-wrap text-[15px]">{msg.content}</div>
                      ) : (
                        <ReactMarkdown>{msg.content}</ReactMarkdown>
                      )}
                    </div>
                    <span className="text-xs text-muted-foreground mt-1 px-1">
                      {format(new Date(msg.createdAt), "h:mm a")}
                    </span>
                  </div>
                </motion.div>
              ))}

              {/* Streaming Message */}
              {isStreaming && streamingMessage && (
                <div className="flex gap-4 max-w-4xl mx-auto">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center flex-shrink-0 shadow-lg shadow-primary/20">
                    <Bot className="w-5 h-5 text-white animate-pulse" />
                  </div>
                  <div className="flex flex-col items-start max-w-[80%]">
                    <div className="px-5 py-3.5 rounded-2xl bg-card glass-panel text-card-foreground rounded-tl-sm prose prose-invert">
                      <ReactMarkdown>{streamingMessage}</ReactMarkdown>
                      <span className="inline-block w-2 h-4 bg-primary animate-pulse ml-1 align-middle" />
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="p-4 bg-background border-t border-border flex-shrink-0">
              <form onSubmit={handleSend} className="max-w-4xl mx-auto relative flex items-center gap-2">
                <Input 
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask your coach anything..."
                  className="pr-14 h-14 rounded-2xl bg-card border-border/50 focus-visible:ring-primary/30"
                  disabled={isStreaming}
                />
                <Button 
                  type="submit" 
                  size="icon" 
                  className="absolute right-2 h-10 w-10 rounded-xl"
                  disabled={!input.trim() || isStreaming}
                >
                  <Send className="w-4 h-4" />
                </Button>
              </form>
              <div className="text-center mt-2">
                <span className="text-[10px] text-muted-foreground uppercase tracking-wider font-bold">AI responses may occasionally be inaccurate.</span>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center relative overflow-hidden">
            <div className="absolute inset-0 z-0 opacity-10 flex items-center justify-center">
              <img src={`${import.meta.env.BASE_URL}images/empty-chat.png`} alt="Empty Chat Background" className="w-[500px] h-[500px] object-contain blur-sm" />
            </div>
            <div className="relative z-10 max-w-md">
              <div className="w-20 h-20 bg-primary/10 rounded-3xl flex items-center justify-center mx-auto mb-6 border border-primary/20 shadow-[0_0_50px_rgba(255,94,0,0.15)]">
                <Bot className="w-10 h-10 text-primary" />
              </div>
              <h3 className="font-display text-2xl font-bold mb-2">Ready to sweat?</h3>
              <p className="text-muted-foreground mb-8 leading-relaxed">
                Select a conversation from the sidebar or start a new session to get personalized workout plans and fitness advice.
              </p>
              <Button onClick={handleCreate} size="lg" className="gap-2 shadow-primary/20">
                <Plus className="w-5 h-5" /> Start New Session
              </Button>
            </div>
          </div>
        )}
      </div>

    </div>
  );
}
