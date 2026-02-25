import express, { type Express, type Request, type Response, type NextFunction } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import multer from "multer";
import path from "path";
import fs from "fs";

// Create uploads directory if it doesn't exist
const uploadDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const uploader = multer({
  storage: multer.diskStorage({
    destination: uploadDir,
    filename: (req, file, cb) => {
      const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
      cb(null, uniqueSuffix + path.extname(file.originalname));
    }
  })
});

// Middleware to check authentication
function requireAuth(req: Request, res: Response, next: NextFunction) {
  if (req.session && (req.session as any).authenticated) {
    return next();
  }
  return res.status(401).json({ message: "Unauthorized" });
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Serve uploaded files statically
  app.use("/uploads", express.static(uploadDir));

  app.post(api.auth.login.path, async (req, res) => {
    try {
      const input = api.auth.login.input.parse(req.body);
      if (input.username === "tvsk360" && input.password === "gigi063") {
        (req.session as any).authenticated = true;
        (req.session as any).username = input.username;
        return res.status(200).json({ success: true });
      }
      return res.status(401).json({ message: "Invalid credentials" });
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      return res.status(500).json({ message: "Internal Server Error" });
    }
  });

  app.post(api.auth.logout.path, (req, res) => {
    req.session.destroy(() => {
      res.status(200).json({ success: true });
    });
  });

  app.get(api.auth.me.path, (req, res) => {
    if (req.session && (req.session as any).authenticated) {
      return res.status(200).json({ authenticated: true, username: (req.session as any).username });
    }
    return res.status(200).json({ authenticated: false });
  });

  app.get(api.documents.list.path, async (req, res) => {
    try {
      const year = req.query.year as string | undefined;
      const branch = req.query.branch as string | undefined;
      const docs = await storage.getDocuments(year, branch);
      res.status(200).json(docs);
    } catch (err) {
      res.status(500).json({ message: "Failed to fetch documents" });
    }
  });

  app.post(api.documents.create.path, requireAuth, uploader.single("file"), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      const title = req.body.title;
      const year = req.body.year;
      const branch = req.body.branch;

      if (!title || !year || !branch) {
        return res.status(400).json({ message: "Missing required fields" });
      }

      const fileUrl = `/uploads/${req.file.filename}`;
      const fileType = req.file.mimetype.startsWith("image/") ? "image" : "pdf";

      const doc = await storage.createDocument({
        title,
        year,
        branch,
        fileUrl,
        fileType
      });

      res.status(201).json(doc);
    } catch (err) {
      res.status(500).json({ message: "Failed to upload document" });
    }
  });

  app.delete(api.documents.delete.path, requireAuth, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid ID" });
      }
      await storage.deleteDocument(id);
      res.status(204).send();
    } catch (err) {
      res.status(500).json({ message: "Failed to delete document" });
    }
  });

  return httpServer;
}
