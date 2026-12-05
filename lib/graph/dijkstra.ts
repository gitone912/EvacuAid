import { GraphEntry } from './types'
import { MinHeap } from './heap'

export function dijkstra(
  graph: Map<string, GraphEntry>,
  startId: string,
  endId: string
): { path: string[]; cost: number } | null {
  if (!graph.has(startId) || !graph.has(endId)) return null

  const dist = new Map<string, number>([[startId, 0]])
  const prev = new Map<string, string>()
  const visited = new Set<string>()
  const pq = new MinHeap<string>()
  pq.push(0, startId)

  while (pq.size > 0) {
    const { priority: cost, value: u } = pq.pop()!
    if (visited.has(u)) continue // stale entry (lazy deletion)
    visited.add(u)
    if (u === endId) break

    for (const { id: v, weight } of graph.get(u)!.neighbors) {
      if (visited.has(v)) continue
      const nd = cost + weight
      if (nd < (dist.get(v) ?? Infinity)) {
        dist.set(v, nd)
        prev.set(v, u)
        pq.push(nd, v)
      }
    }
  }

  if (!visited.has(endId)) return null
  return { path: rebuild(prev, endId), cost: dist.get(endId)! }
}

export function rebuild(prev: Map<string, string>, endId: string): string[] {
  const path: string[] = []
  let c: string | undefined = endId
  while (c !== undefined) {
    path.push(c)
    c = prev.get(c)
  }
  return path.reverse()
}
