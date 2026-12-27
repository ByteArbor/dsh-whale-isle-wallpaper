const key = 'dsh-whale-studio:favorites'

export class StudioFavorites {
  private readonly ids = new Set<string>()

  constructor() {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(key) ?? '[]')
      if (!Array.isArray(saved)) return
      for (const value of saved) {
        if (typeof value === 'string') this.ids.add(value)
      }
    } catch {
      // Editing still works when local storage is unavailable.
    }
  }

  has(id: string): boolean {
    return this.ids.has(id)
  }

  toggle(id: string): void {
    if (this.has(id)) this.ids.delete(id)
    else this.ids.add(id)
    try {
      localStorage.setItem(key, JSON.stringify([...this.ids]))
    } catch {
      // Keep the in-memory favorites for the rest of the session.
    }
  }
}
