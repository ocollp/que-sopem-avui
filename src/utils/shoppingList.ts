import type { Ingredient } from '../types'

export interface AggregatedIngredient {
  name: string
  quantity?: number
  unit?: string
  supermarketIds: string[]
}

export function aggregateIngredients(ingredients: Ingredient[]): AggregatedIngredient[] {
  const byKey = new Map<string, AggregatedIngredient>()
  for (const ing of ingredients) {
    const key = [ing.name, ing.unit ?? ''].join('|')
    const existing = byKey.get(key)
    if (existing) {
      if (ing.quantity != null) {
        existing.quantity = (existing.quantity ?? 0) + ing.quantity
      }
      if (ing.supermarketIds) {
        existing.supermarketIds = [...new Set([...existing.supermarketIds, ...ing.supermarketIds])]
      }
    } else {
      byKey.set(key, {
        name: ing.name,
        quantity: ing.quantity,
        unit: ing.unit,
        supermarketIds: ing.supermarketIds ?? [],
      })
    }
  }
  return Array.from(byKey.values()).sort((a, b) => a.name.localeCompare(b.name))
}

export function ingredientsBySupermarket(
  aggregated: AggregatedIngredient[],
  supermarketId: string
): AggregatedIngredient[] {
  return aggregated.filter((ing) => ing.supermarketIds.includes(supermarketId))
}
