import type { Art } from '../canvas'

const historyLimit = 60

export class StudioHistory {
  private readonly past: Art[] = []
  private readonly future: Art[] = []
  private snapshot: Art
  private readonly initial: string

  constructor(
    art: Art,
    private readonly initialName: string,
  ) {
    this.snapshot = structuredClone(art)
    this.initial = JSON.stringify(art)
  }

  isDirty(art: Art, name: string): boolean {
    return name !== this.initialName || JSON.stringify(art) !== this.initial
  }

  get canUndo(): boolean {
    return this.past.length > 0
  }

  get canRedo(): boolean {
    return this.future.length > 0
  }

  commit(art: Art): boolean {
    if (JSON.stringify(art) === JSON.stringify(this.snapshot)) return false
    this.past.push(this.snapshot)
    if (this.past.length > historyLimit) this.past.shift()
    this.future.length = 0
    this.snapshot = structuredClone(art)
    return true
  }

  undo(): Art | undefined {
    const previous = this.past.pop()
    if (!previous) return
    this.future.push(this.snapshot)
    this.snapshot = structuredClone(previous)
    return previous
  }

  redo(): Art | undefined {
    const next = this.future.pop()
    if (!next) return
    this.past.push(this.snapshot)
    this.snapshot = structuredClone(next)
    return next
  }
}
