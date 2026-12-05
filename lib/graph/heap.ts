/** Binary min-heap keyed by priority. push/pop are O(log n). */
export class MinHeap<T> {
  private items: { p: number; v: T }[] = []

  get size(): number {
    return this.items.length
  }

  push(priority: number, value: T): void {
    const a = this.items
    a.push({ p: priority, v: value })
    let i = a.length - 1
    while (i > 0) {
      const parent = (i - 1) >> 1
      if (a[parent].p <= a[i].p) break
      ;[a[parent], a[i]] = [a[i], a[parent]]
      i = parent
    }
  }

  pop(): { priority: number; value: T } | undefined {
    const a = this.items
    if (a.length === 0) return undefined
    const top = a[0]
    const last = a.pop()!
    if (a.length > 0) {
      a[0] = last
      let i = 0
      for (;;) {
        const l = 2 * i + 1
        const r = l + 1
        let m = i
        if (l < a.length && a[l].p < a[m].p) m = l
        if (r < a.length && a[r].p < a[m].p) m = r
        if (m === i) break
        ;[a[m], a[i]] = [a[i], a[m]]
        i = m
      }
    }
    return { priority: top.p, value: top.v }
  }
}
