import { useState, useRef, useEffect } from "react";
import { format } from "date-fns";
import { Link } from "wouter";
import { 
  ArrowLeft, 
  MoreVertical, 
  Phone, 
  Video, 
  Smile, 
  Paperclip, 
  SendHorizontal,
  CheckCheck,
  Check,
  MessageSquareOff
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useChat, useChatMessages, useSendMessage } from "@/hooks/use-chat";
import { cn } from "@/lib/utils";

interface ChatAreaProps {
  chatId: number | null;
}

export function ChatArea({ chatId }: ChatAreaProps) {
  const { data: chat, isLoading: isLoadingChat } = useChat(chatId);
  const { data: messages, isLoading: isLoadingMessages } = useChatMessages(chatId);
  const sendMessageMutation = useSendMessage(chatId);
  
  const [inputValue, setInputValue] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() || !chatId) return;
    
    sendMessageMutation.mutate(inputValue.trim(), {
      onSuccess: () => setInputValue(""),
    });
  };

  if (!chatId) {
    return (
      <div className="h-full flex flex-col items-center justify-center bg-chat-pattern">
        <div className="w-32 h-32 bg-white rounded-full flex items-center justify-center shadow-xl shadow-black/5 mb-6 animate-in fade-in zoom-in duration-500">
          <MessageSquareOff className="w-12 h-12 text-primary/60" />
        </div>
        <h2 className="text-2xl font-bold text-foreground mb-2">Replit Messenger</h2>
        <p className="text-muted-foreground max-w-sm text-center">
          Select a chat from the sidebar to start messaging, or create a new conversation.
        </p>
      </div>
    );
  }

  if (isLoadingChat) {
    return (
      <div className="h-full flex items-center justify-center bg-chat-pattern">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!chat) return null;

  return (
    <div className="h-full flex flex-col bg-chat-pattern relative">
      {/* Header */}
      <div className="h-16 flex items-center justify-between px-4 bg-white/80 backdrop-blur-md border-b border-border sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <Link href="/" className="md:hidden p-2 -ml-2 rounded-full hover:bg-muted text-muted-foreground">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <Avatar className="w-10 h-10 border border-border/50">
            <AvatarImage src={chat.user.avatar} />
            <AvatarFallback>{chat.user.name.charAt(0)}</AvatarFallback>
          </Avatar>
          <div>
            <h2 className="font-semibold text-[15px] leading-tight text-foreground flex items-center gap-1.5">
              {chat.user.name}
            </h2>
            <p className="text-xs text-muted-foreground">
              {chat.user.status === "online" ? (
                <span className="text-primary font-medium">Online</span>
              ) : (
                <span className="capitalize">{chat.user.status}</span>
              )}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button className="p-2.5 rounded-full hover:bg-muted text-muted-foreground transition-colors hidden sm:block">
            <Video className="w-5 h-5" />
          </button>
          <button className="p-2.5 rounded-full hover:bg-muted text-muted-foreground transition-colors hidden sm:block">
            <Phone className="w-5 h-5" />
          </button>
          <button className="p-2.5 rounded-full hover:bg-muted text-muted-foreground transition-colors">
            <MoreVertical className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
        {isLoadingMessages ? (
          <div className="flex justify-center py-4">
            <span className="px-4 py-1.5 bg-white shadow-sm rounded-full text-xs font-medium text-muted-foreground uppercase tracking-wider animate-pulse">
              Loading messages...
            </span>
          </div>
        ) : messages?.length === 0 ? (
          <div className="flex justify-center py-10">
            <span className="px-4 py-2 bg-white/80 shadow-sm rounded-lg text-sm text-muted-foreground text-center max-w-xs">
              This is the beginning of your chat with <strong>{chat.user.name}</strong>. Send a message to say hi!
            </span>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {messages?.map((msg, index) => {
              const isSentByMe = msg.senderId === 0;
              const prevMsg = index > 0 ? messages[index - 1] : null;
              const isConsecutive = prevMsg?.senderId === msg.senderId;
              
              return (
                <div 
                  key={msg.id} 
                  className={cn(
                    "flex flex-col max-w-[75%] sm:max-w-[65%]",
                    isSentByMe ? "self-end items-end" : "self-start items-start",
                    isConsecutive ? "mt-0.5" : "mt-3"
                  )}
                >
                  <div className={cn(
                    "px-4 py-2 shadow-sm relative group",
                    isSentByMe 
                      ? "bg-[hsl(var(--bubble-sent))] text-foreground rounded-2xl rounded-tr-sm" 
                      : "bg-[hsl(var(--bubble-received))] text-foreground rounded-2xl rounded-tl-sm border border-black/5"
                  )}>
                    <p className="text-[15px] leading-relaxed break-words whitespace-pre-wrap">
                      {msg.content}
                    </p>
                    <div className={cn(
                      "flex items-center gap-1 mt-1 justify-end",
                      isSentByMe ? "opacity-70" : "opacity-50"
                    )}>
                      <span className="text-[10px] uppercase font-medium">
                        {format(new Date(msg.timestamp || Date.now()), "h:mm a")}
                      </span>
                      {isSentByMe && (
                        <CheckCheck className="w-3.5 h-3.5 text-blue-500" />
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
        <div ref={messagesEndRef} className="h-1" />
      </div>

      {/* Input Area */}
      <div className="p-3 sm:p-4 bg-white/80 backdrop-blur-md border-t border-border">
        <form 
          onSubmit={handleSend}
          className="flex items-end gap-2 bg-muted/40 p-1.5 rounded-2xl border border-border/50 focus-within:border-primary/30 focus-within:bg-white focus-within:shadow-sm transition-all"
        >
          <div className="flex items-center gap-1 mb-1">
            <button type="button" className="p-2 text-muted-foreground hover:text-foreground rounded-full hover:bg-muted transition-colors">
              <Smile className="w-5 h-5" />
            </button>
            <button type="button" className="p-2 text-muted-foreground hover:text-foreground rounded-full hover:bg-muted transition-colors">
              <Paperclip className="w-5 h-5" />
            </button>
          </div>
          
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Type a message..."
            className="flex-1 bg-transparent border-none py-3 px-2 outline-none text-[15px] placeholder:text-muted-foreground max-h-32 resize-none"
            autoComplete="off"
          />
          
          <button 
            type="submit" 
            disabled={!inputValue.trim() || sendMessageMutation.isPending}
            className={cn(
              "p-3 rounded-xl mb-0.5 flex items-center justify-center transition-all duration-200",
              inputValue.trim() 
                ? "bg-primary text-primary-foreground shadow-md hover:shadow-lg hover:-translate-y-0.5" 
                : "bg-muted text-muted-foreground"
            )}
          >
            <SendHorizontal className="w-5 h-5" />
          </button>
        </form>
      </div>
    </div>
  );
}
