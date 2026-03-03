import { useState, useMemo } from "react";
import { Link } from "wouter";
import { format, isToday, isYesterday } from "date-fns";
import { Search, Edit, CheckCircle2 } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useChats } from "@/hooks/use-chat";
import { cn } from "@/lib/utils";

interface ChatSidebarProps {
  activeChatId: number | null;
}

export function ChatSidebar({ activeChatId }: ChatSidebarProps) {
  const { data: chats, isLoading } = useChats();
  const [searchQuery, setSearchQuery] = useState("");

  const filteredChats = useMemo(() => {
    if (!chats) return [];
    if (!searchQuery) return chats;
    return chats.filter(chat => 
      chat.user.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [chats, searchQuery]);

  const formatMessageTime = (dateStr?: string | Date | null) => {
    if (!dateStr) return "";
    const date = new Date(dateStr);
    if (isToday(date)) return format(date, "h:mm a");
    if (isYesterday(date)) return "Yesterday";
    return format(date, "MM/dd/yyyy");
  };

  return (
    <div className="flex flex-col h-full bg-white border-r border-border">
      {/* Sidebar Header */}
      <div className="px-4 pt-5 pb-3 flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Chats</h1>
        <button className="p-2 rounded-full hover:bg-muted transition-colors text-muted-foreground hover:text-foreground">
          <Edit className="w-5 h-5" />
        </button>
      </div>

      {/* Search Bar */}
      <div className="px-4 pb-4">
        <div className="relative group">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
          <input
            type="text"
            placeholder="Search messages or users"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-muted/60 text-sm rounded-xl pl-9 pr-4 py-2.5 outline-none focus:bg-white focus:ring-2 focus:ring-primary/20 border border-transparent focus:border-primary/30 transition-all placeholder:text-muted-foreground"
          />
        </div>
      </div>

      {/* Chat List */}
      <div className="flex-1 overflow-y-auto">
        {isLoading ? (
          <div className="p-4 space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="flex items-center gap-3 animate-pulse">
                <div className="w-12 h-12 rounded-full bg-muted"></div>
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-muted rounded w-1/2"></div>
                  <div className="h-3 bg-muted rounded w-3/4"></div>
                </div>
              </div>
            ))}
          </div>
        ) : filteredChats.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-muted-foreground p-6 text-center space-y-3">
            <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center">
              <Search className="w-6 h-6 opacity-50" />
            </div>
            <p className="text-sm">No chats found matching "{searchQuery}"</p>
          </div>
        ) : (
          <div className="flex flex-col">
            {filteredChats.map((chat) => (
              <Link key={chat.id} href={`/chat/${chat.id}`} className="block">
                <div className={cn(
                  "flex items-center gap-3 px-4 py-3 mx-2 rounded-xl cursor-pointer transition-all duration-200",
                  activeChatId === chat.id 
                    ? "bg-primary/10 hover:bg-primary/15" 
                    : "hover:bg-muted"
                )}>
                  <div className="relative flex-shrink-0">
                    <Avatar className="w-12 h-12 border border-border/50 shadow-sm">
                      <AvatarImage src={chat.user.avatar} alt={chat.user.name} />
                      <AvatarFallback className="bg-primary/5 text-primary font-medium">
                        {chat.user.name.slice(0, 2).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    {chat.user.status === "online" && (
                      <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full z-10" />
                    )}
                  </div>
                  
                  <div className="flex-1 min-w-0 flex flex-col justify-center">
                    <div className="flex justify-between items-baseline mb-1">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className="font-semibold text-[15px] truncate text-foreground">
                          {chat.user.name}
                        </span>
                        {chat.user.isVerified && (
                          <CheckCircle2 className="w-3.5 h-3.5 text-blue-500 flex-shrink-0" />
                        )}
                      </div>
                      {chat.lastMessage && (
                        <span className={cn(
                          "text-xs flex-shrink-0 ml-2",
                          chat.unreadCount > 0 ? "text-primary font-medium" : "text-muted-foreground"
                        )}>
                          {formatMessageTime(chat.lastMessage.timestamp)}
                        </span>
                      )}
                    </div>
                    
                    <div className="flex justify-between items-center gap-2">
                      <p className={cn(
                        "text-[13px] truncate",
                        chat.unreadCount > 0 ? "text-foreground font-medium" : "text-muted-foreground"
                      )}>
                        {chat.lastMessage 
                          ? chat.lastMessage.content 
                          : <span className="italic opacity-70">No messages yet</span>}
                      </p>
                      {chat.unreadCount > 0 && (
                        <span className="bg-primary text-primary-foreground text-[11px] font-bold px-2 py-0.5 rounded-full min-w-[20px] text-center flex-shrink-0 shadow-sm">
                          {chat.unreadCount}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
