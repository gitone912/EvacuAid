import { test } from 'node:test'
import assert from 'node:assert/strict'
import { HOTEL_SCENARIOS, DEFAULT_BUILDING } from '../lib/graph/hotelExample'
import { buildUnifiedGraph } from '../lib/graph/buildGraph'
import { dijkstra } from '../lib/graph/dijkstra'
import { astar, heuristicWeights } from '../lib/graph/astar'
import { MinHeap } from '../lib/graph/heap'
import type { Building } from '../lib/graph/types'

test('MinHeap pops in ascending order', () => {
  const h = new MinHeap<number>()
  const xs = Array.from({ length: 500 }, () => Math.random() * 1000)
  xs.forEach((x) => h.push(x, x))
  const out: number[] = []
  while (h.size) out.push(h.pop()!.value)
  assert.deepEqual(out, [...xs].sort((a, b) => a - b))
})

const buildings: [string, Building][] = [
  ['default', DEFAULT_BUILDING],
  ...HOTEL_SCENARIOS.map((s: any) => [String(s.id ?? s.name), s.building] as [string, Building]),
]

for (const [name, building] of buildings) {
  for (const avoidDanger of [false, true]) for (const fire of [false, true]) {
    test(`A* cost equals Dijkstra on every pair: ${name} danger=${avoidDanger} fire=${fire}`, () => {
      const g = buildUnifiedGraph(building, avoidDanger, new Set(), fire)
      const w = heuristicWeights(g)
      const ids = [...g.keys()]
      for (const s of ids) for (const t of ids) {
        const d = dijkstra(g, s, t)
        const a = astar(g, s, t, w)
        assert.equal(a === null, d === null, `${s}->${t} reachability`)
        if (d && a) assert.ok(Math.abs(a.cost - d.cost) < 1e-9, `${s}->${t}: A* ${a.cost} vs Dijkstra ${d.cost}`)
      }
    })
  }
}
