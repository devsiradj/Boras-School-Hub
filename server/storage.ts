import { db } from "./db";
import { documents, type InsertDocument, type Document } from "@shared/schema";
import { eq, and } from "drizzle-orm";

export interface IStorage {
  getDocuments(year?: string, branch?: string): Promise<Document[]>;
  createDocument(doc: InsertDocument & { fileUrl: string; fileType: string }): Promise<Document>;
  deleteDocument(id: number): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getDocuments(year?: string, branch?: string): Promise<Document[]> {
    let query = db.select().from(documents);
    if (year && branch) {
      return await query.where(and(eq(documents.year, year), eq(documents.branch, branch)));
    } else if (year) {
      return await query.where(eq(documents.year, year));
    } else if (branch) {
      return await query.where(eq(documents.branch, branch));
    }
    return await query;
  }

  async createDocument(doc: InsertDocument & { fileUrl: string; fileType: string }): Promise<Document> {
    const [document] = await db.insert(documents).values(doc).returning();
    return document;
  }

  async deleteDocument(id: number): Promise<void> {
    await db.delete(documents).where(eq(documents.id, id));
  }
}

export const storage = new DatabaseStorage();
