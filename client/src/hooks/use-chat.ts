import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import type { ChatWithDetails, Message } from "@shared/schema";

// Helper to log formatting errors but keep UI alive
const safeParse = <T>(schema: any, data: any, fallback: T): T => {
  const result = schema.safeParse(data);
  if (!result.success) {
    console.error("Zod parse error:", result.error);
    return data as T; // Fallback to raw data rather than crashing the whole UI if backend drifts
  }
  return result.data;
};

export function useChats() {
  return useQuery<ChatWithDetails[]>({
    queryKey: [api.chats.list.path],
    queryFn: async () => {
      const res = await fetch(api.chats.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch chats");
      const data = await res.json();
      return data; // Trusting the backend shapes it as ChatWithDetails[]
    },
  });
}

export function useChat(id: number | null) {
  return useQuery<ChatWithDetails>({
    queryKey: [api.chats.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.chats.get.path, { id: id! });
      const res = await fetch(url, { credentials: "include" });
      if (res.status === 404) throw new Error("Chat not found");
      if (!res.ok) throw new Error("Failed to fetch chat");
      return await res.json();
    },
    enabled: !!id,
  });
}

export function useChatMessages(chatId: number | null) {
  return useQuery<Message[]>({
    queryKey: [api.messages.list.path, chatId],
    queryFn: async () => {
      const url = buildUrl(api.messages.list.path, { chatId: chatId! });
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch messages");
      return await res.json();
    },
    enabled: !!chatId,
    // Polling could be enabled here for real-time without websockets
    // refetchInterval: 3000, 
  });
}

export function useSendMessage(chatId: number | null) {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (content: string) => {
      if (!chatId) throw new Error("No chat selected");
      const url = buildUrl(api.messages.create.path, { chatId });
      const res = await fetch(url, {
        method: api.messages.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
        credentials: "include",
      });
      
      if (!res.ok) throw new Error("Failed to send message");
      return await res.json();
    },
    onSuccess: () => {
      // Invalidate both the messages for this chat AND the chat list (to update 'lastMessage' snippet)
      queryClient.invalidateQueries({ queryKey: [api.messages.list.path, chatId] });
      queryClient.invalidateQueries({ queryKey: [api.chats.list.path] });
    },
  });
}
