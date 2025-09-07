import { type HistoryItem } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // History operations
  addHistoryItem(item: Omit<HistoryItem, 'id'>): Promise<HistoryItem>;
  getRecentHistory(limit: number): Promise<HistoryItem[]>;
}

export class MemStorage implements IStorage {
  private history: Map<string, HistoryItem>;

  constructor() {
    this.history = new Map();
  }

  async addHistoryItem(item: Omit<HistoryItem, 'id'>): Promise<HistoryItem> {
    const id = randomUUID();
    const historyItem: HistoryItem = { ...item, id };
    
    // Keep only recent items (limit to 100 total)
    if (this.history.size >= 100) {
      const oldestKey = Array.from(this.history.keys())[0];
      this.history.delete(oldestKey);
    }
    
    this.history.set(id, historyItem);
    return historyItem;
  }

  async getRecentHistory(limit: number): Promise<HistoryItem[]> {
    const items = Array.from(this.history.values())
      .sort((a, b) => b.timestamp - a.timestamp)
      .slice(0, limit);
    
    return items;
  }
}

export const storage = new MemStorage();
