export interface Ingredient {
  name: string
  quantity?: number
  unit?: string
  supermarketIds?: string[]
}

export type MealCategory = 'vegetarian' | 'peix' | 'carn'

export interface Meal {
  id: string
  name: string
  description?: string
  ingredients: Ingredient[]
  categories?: MealCategory[]
  emoji?: string
  image?: string
}

export interface Supermarket {
  id: string
  name: string
  logo?: string
}
