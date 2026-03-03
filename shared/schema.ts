import { pgTable, text, serial, timestamp, boolean, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  avatar: text("avatar").notNull(),
  status: text("status").notNull(), // online, offline, away
  isVerified: boolean("is_verified").default(false).notNull(),
});

export const chats = pgTable("chats", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(), // ID of the other user in the chat
  unreadCount: integer("unread_count").default(0).notNull(),
  isPinned: boolean("is_pinned").default(false).notNull(),
});

export const messages = pgTable("messages", {
  id: serial("id").primaryKey(),
  chatId: integer("chat_id").notNull(),
  senderId: integer("sender_id").notNull(), // 0 = current user, otherwise matches chat.userId
  content: text("content").notNull(),
  timestamp: timestamp("timestamp").defaultNow(),
});

// schemas
export const insertUserSchema = createInsertSchema(users).omit({ id: true });
export const insertChatSchema = createInsertSchema(chats).omit({ id: true });
export const insertMessageSchema = createInsertSchema(messages).omit({ id: true, timestamp: true });

// types
export type User = typeof users.$inferSelect;
export type Chat = typeof chats.$inferSelect;
export type Message = typeof messages.$inferSelect;

export type ChatWithDetails = Chat & { user: User; lastMessage?: Message };

export type SendMessageRequest = z.infer<typeof insertMessageSchema>;
