import { db } from "./db";
import { users, chats, messages, type User, type Chat, type Message, type ChatWithDetails, type SendMessageRequest } from "@shared/schema";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  getUsers(): Promise<User[]>;
  getUser(id: number): Promise<User | undefined>;
  getChats(): Promise<ChatWithDetails[]>;
  getChat(id: number): Promise<ChatWithDetails | undefined>;
  getMessages(chatId: number): Promise<Message[]>;
  createMessage(chatId: number, senderId: number, content: string): Promise<Message>;
  // Setup data
  createUser(user: Omit<User, "id">): Promise<User>;
  createChat(chat: Omit<Chat, "id">): Promise<Chat>;
}

export class DatabaseStorage implements IStorage {
  async getUsers(): Promise<User[]> {
    return await db.select().from(users);
  }

  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getChats(): Promise<ChatWithDetails[]> {
    const allChats = await db.select().from(chats);
    const chatsWithDetails: ChatWithDetails[] = [];
    
    for (const chat of allChats) {
      const user = await this.getUser(chat.userId);
      const [lastMessage] = await db.select().from(messages).where(eq(messages.chatId, chat.id)).orderBy(desc(messages.timestamp)).limit(1);
      
      if (user) {
        chatsWithDetails.push({
          ...chat,
          user,
          lastMessage,
        });
      }
    }
    
    return chatsWithDetails;
  }

  async getChat(id: number): Promise<ChatWithDetails | undefined> {
    const [chat] = await db.select().from(chats).where(eq(chats.id, id));
    if (!chat) return undefined;
    
    const user = await this.getUser(chat.userId);
    const [lastMessage] = await db.select().from(messages).where(eq(messages.chatId, chat.id)).orderBy(desc(messages.timestamp)).limit(1);
    
    if (!user) return undefined;
    
    return {
      ...chat,
      user,
      lastMessage,
    };
  }

  async getMessages(chatId: number): Promise<Message[]> {
    return await db.select().from(messages).where(eq(messages.chatId, chatId)).orderBy(messages.timestamp);
  }

  async createMessage(chatId: number, senderId: number, content: string): Promise<Message> {
    const [message] = await db.insert(messages).values({
      chatId,
      senderId,
      content,
    }).returning();
    return message;
  }

  async createUser(user: Omit<User, "id">): Promise<User> {
    const [created] = await db.insert(users).values(user).returning();
    return created;
  }

  async createChat(chat: Omit<Chat, "id">): Promise<Chat> {
    const [created] = await db.insert(chats).values(chat).returning();
    return created;
  }
}

export const storage = new DatabaseStorage();
