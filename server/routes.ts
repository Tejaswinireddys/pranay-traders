import type { Express, Request, Response, NextFunction } from "express";
import { createServer } from "node:http";
import type { Server } from "node:http";
import { storage } from "./storage";
import {
  insertPostSchema,
  insertGallerySchema,
  insertInquirySchema,
} from "@shared/schema";

// Simple admin auth. Set ADMIN_PASSWORD in the environment. There is no
// default. The client sends that value on admin writes via x-admin-token.
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD?.trim() ?? "";

function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const token = req.header("x-admin-token");
  if (!ADMIN_PASSWORD || token !== ADMIN_PASSWORD) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  next();
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Allow large base64 image uploads
  app.use((req, res, next) => next());

  // ---- Admin login ----
  app.post("/api/admin/login", (req, res) => {
    const { password } = req.body ?? {};
    if (!ADMIN_PASSWORD || password !== ADMIN_PASSWORD) {
      return res.status(401).json({ message: "Incorrect password" });
    }
    return res.json({ token: ADMIN_PASSWORD });
  });

  // ---- Posts (public read) ----
  app.get("/api/posts", async (_req, res) => {
    res.json(await storage.getPosts());
  });

  app.post("/api/posts", requireAdmin, async (req, res) => {
    const parsed = insertPostSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ message: parsed.error.errors[0]?.message });
    }
    res.status(201).json(await storage.createPost(parsed.data));
  });

  app.delete("/api/posts/:id", requireAdmin, async (req, res) => {
    const result = await storage.deletePost(Number(req.params.id));
    res.json(result);
  });

  // ---- Gallery (public read) ----
  app.get("/api/gallery", async (_req, res) => {
    res.json(await storage.getGalleryItems());
  });

  app.post("/api/gallery", requireAdmin, async (req, res) => {
    const parsed = insertGallerySchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ message: parsed.error.errors[0]?.message });
    }
    res.status(201).json(await storage.createGalleryItem(parsed.data));
  });

  app.delete("/api/gallery/:id", requireAdmin, async (req, res) => {
    const result = await storage.deleteGalleryItem(Number(req.params.id));
    res.json(result);
  });

  // ---- Inquiries (public create, admin read/delete) ----
  app.post("/api/inquiries", async (req, res) => {
    const parsed = insertInquirySchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ message: parsed.error.errors[0]?.message });
    }
    // The inquiries table has no columns for these, so keep them with the message.
    const extras = [req.body.orderType, req.body.product]
      .filter((v) => typeof v === "string" && v)
      .map((v) => `[${v}]`)
      .join(" ");
    const message = extras
      ? `${extras}\n${parsed.data.message}`
      : parsed.data.message;
    res
      .status(201)
      .json(await storage.createInquiry({ ...parsed.data, message }));
  });

  app.get("/api/inquiries", requireAdmin, async (_req, res) => {
    res.json(await storage.getInquiries());
  });

  app.delete("/api/inquiries/:id", requireAdmin, async (req, res) => {
    const result = await storage.deleteInquiry(Number(req.params.id));
    res.json(result);
  });

  return httpServer;
}
