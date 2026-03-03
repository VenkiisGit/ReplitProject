import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";

async function seedDatabase() {
  const existingUsers = await storage.getUsers();
  if (existingUsers.length === 0) {
    const user1 = await storage.createUser({ name: "Elmer", avatar: "https://i.pravatar.cc/150?u=elmer", status: "online", isVerified: false });
    const user2 = await storage.createUser({ name: "Samuel", avatar: "https://i.pravatar.cc/150?u=samuel", status: "away", isVerified: true });
    const user3 = await storage.createUser({ name: "Cody", avatar: "https://i.pravatar.cc/150?u=cody", status: "offline", isVerified: false });
    const user4 = await storage.createUser({ name: "Audrey", avatar: "https://i.pravatar.cc/150?u=audrey", status: "online", isVerified: false });

    const chat1 = await storage.createChat({ userId: user1.id, unreadCount: 1, isPinned: false });
    const chat2 = await storage.createChat({ userId: user2.id, unreadCount: 0, isPinned: false });
    const chat3 = await storage.createChat({ userId: user3.id, unreadCount: 0, isPinned: false });
    const chat4 = await storage.createChat({ userId: user4.id, unreadCount: 0, isPinned: false });

    await storage.createMessage(chat1.id, user1.id, "That's a good suggestion! Thanks.");
    await storage.createMessage(chat2.id, user2.id, "Hello?");
    await storage.createMessage(chat3.id, user3.id, "Are you ready?");
    await storage.createMessage(chat4.id, user4.id, "Can you send me the final files?");
    await storage.createMessage(chat3.id, 0, "Almost, give me 5 mins.");
  }
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  await seedDatabase();

  app.get(api.users.list.path, async (req, res) => {
    const usersList = await storage.getUsers();
    res.json(usersList);
  });

  app.get(api.users.get.path, async (req, res) => {
    const user = await storage.getUser(Number(req.params.id));
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.json(user);
  });

  app.get(api.chats.list.path, async (req, res) => {
    const chatsList = await storage.getChats();
    res.json(chatsList);
  });

  app.get(api.chats.get.path, async (req, res) => {
    const chat = await storage.getChat(Number(req.params.id));
    if (!chat) {
      return res.status(404).json({ message: "Chat not found" });
    }
    res.json(chat);
  });

  app.get(api.messages.list.path, async (req, res) => {
    const chatId = Number(req.params.chatId);
    const chatMessages = await storage.getMessages(chatId);
    res.json(chatMessages);
  });

  app.post(api.messages.create.path, async (req, res) => {
    try {
      const chatId = Number(req.params.chatId);
      const input = api.messages.create.input.parse(req.body);
      const message = await storage.createMessage(chatId, 0, input.content); // 0 is the current user ID mock
      res.status(201).json(message);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  return httpServer;
}
