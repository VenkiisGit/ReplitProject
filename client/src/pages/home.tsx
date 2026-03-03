import { useRoute } from "wouter";
import { ChatSidebar } from "@/components/chat-sidebar";
import { ChatArea } from "@/components/chat-area";
import { cn } from "@/lib/utils";

export default function Home() {
  // Use wouter to manage the selected chat ID in the URL
  const [match, params] = useRoute("/chat/:id");
  const chatId = match && params.id ? parseInt(params.id, 10) : null;

  return (
    <div className="flex h-screen w-full bg-background overflow-hidden font-sans">
      {/* 
        Sidebar: 
        Hidden on mobile if a chat is selected. 
        Takes up 380px fixed width on desktop.
      */}
      <div 
        className={cn(
          "h-full w-full md:w-[380px] lg:w-[400px] flex-shrink-0 shadow-lg md:shadow-none z-20",
          chatId ? "hidden md:block" : "block"
        )}
      >
        <ChatSidebar activeChatId={chatId} />
      </div>

      {/* 
        Chat Area:
        Takes up remaining space.
        Hidden on mobile if NO chat is selected.
      */}
      <div 
        className={cn(
          "h-full flex-1 flex flex-col z-10",
          !chatId ? "hidden md:flex" : "flex"
        )}
      >
        <ChatArea chatId={chatId} />
      </div>
    </div>
  );
}
