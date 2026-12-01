/**
 * Gleiche Regel wie public.create_building(): Wohnungen fortlaufend auf Stiegen verteilen,
 * Rest auf die ersten Stiegen. 24 / 2 → [{stiege:1, from:1, to:12}, {stiege:2, from:13, to:24}]
 */
export function distributeUnits(units: number, stiegen: number) {
  const result: { stiege: number; from: number; to: number }[] = []
  if (units < 1 || stiegen < 1) return result
  let top = 1
  for (let s = 1; s <= stiegen; s++) {
    const count = Math.floor(units / stiegen) + (s <= units % stiegen ? 1 : 0)
    if (count === 0) continue
    result.push({ stiege: s, from: top, to: top + count - 1 })
    top += count
  }
  return result
}
