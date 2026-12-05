import { GraphEntry, MapNode } from './types'
import { MinHeap } from './heap'
import { rebuild } from './dijkstra'

/**
 * Heuristic h(n) = alpha * xyDistance + beta * |floor difference|.
 *
 * Both weights are derived from the graph itself so h never overestimates:
 *  - alpha = the cheapest cost per pixel of any edge (weights are rounded
 *    and have a minimum, so a fixed "dist / 10" can overestimate).
 *  - beta  = the cheapest extra cost per floor of any cross-floor edge,
 *    after removing that edge's own xy share.
 * Every edge then satisfies w >= alpha*d + beta*|dFloor|, so by the triangle
 * inequality h is consistent (and therefore admissible) and A* returns the
 * same cost as Dijkstra.
 */
export function heuristicWeights(graph: Map<string, GraphEntry>): { alpha: number; beta: number } {
  let alpha = Infinity
  for (const { node, neighbors } of graph.values()) {
    for (const { id, weight } of neighbors) {
      const m = graph.get(id)!.node
      const d = Math.hypot(node.x - m.x, node.y - m.y)
      if (d > 0) alpha = Math.min(alpha, weight / d)
    }
  }
  if (!isFinite(alpha)) alpha = 0

  let beta = Infinity
  for (const { node, neighbors } of graph.values()) {
    for (const { id, weight } of neighbors) {
      const m = graph.get(id)!.node
      const floors = Math.abs(node.floorId - m.floorId)
      if (floors === 0) continue
      const d = Math.hypot(node.x - m.x, node.y - m.y)
      beta = Math.min(beta, (weight - alpha * d) / floors)
    }
  }
  if (!isFinite(beta) || beta < 0) beta = 0
  return { alpha, beta }
}

export function astar(
  graph: Map<string, GraphEntry>,
  startId: string,
  endId: string,
  weights = heuristicWeights(graph)
): { path: string[]; cost: number } | null {
  const endNode = graph.get(endId)?.node
  if (!endNode || !graph.has(startId)) return null
  const { alpha, beta } = weights
  const h = (n: MapNode) =>
    alpha * Math.hypot(n.x - endNode.x, n.y - endNode.y) + beta * Math.abs(n.floorId - endNode.floorId)

  const g = new Map<string, number>([[startId, 0]])
  const prev = new Map<string, string>()
  const closed = new Set<string>()
  const open = new MinHeap<string>()
  open.push(h(graph.get(startId)!.node), startId)

  while (open.size > 0) {
    const u = open.pop()!.value
    if (closed.has(u)) continue // stale entry
    if (u === endId) return { path: rebuild(prev, endId), cost: g.get(endId)! }
    closed.add(u)

    const gu = g.get(u)!
    for (const { id: v, weight } of graph.get(u)!.neighbors) {
      if (closed.has(v)) continue
      const tg = gu + weight
      if (tg < (g.get(v) ?? Infinity)) {
        g.set(v, tg)
        prev.set(v, u)
        open.push(tg + h(graph.get(v)!.node), v)
      }
    }
  }
  return null
}
