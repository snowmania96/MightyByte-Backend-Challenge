type UrlMapping = {
  originalUrl: string;
};

class UrlStore {
  private store: Map<string, UrlMapping> = new Map();

  async set(code: string, originalUrl: string): Promise<void> {
    this.store.set(code, { originalUrl });
  }

  async get(code: string): Promise<string | null> {
    const entry = this.store.get(code);
    return entry ? entry.originalUrl : null;
  }
}

export const urlStore = new UrlStore();
