import { useMemo, useState, useEffect } from 'react'
import { useLocation, Link } from 'react-router-dom'
import { mealsMock } from '../data/mealsMock'
import { supermarkets } from '../data/supermarkets'
import { aggregateIngredients, ingredientsBySupermarket } from '../utils/shoppingList'
import type { AggregatedIngredient } from '../utils/shoppingList'
import './ShoppingList.css'

const STORAGE_KEY = 'que-sopem-avui-shopping-checked'

function ingredientKey(ing: AggregatedIngredient): string {
  return `${ing.name}:${ing.quantity ?? ''}:${ing.unit ?? ''}`
}

function itemKey(supermarketId: string, ing: AggregatedIngredient): string {
  return `${supermarketId}:${ing.name}:${ing.quantity ?? ''}:${ing.unit ?? ''}`
}

function loadChecked(): Set<string> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return new Set(JSON.parse(raw))
  } catch (_) {}
  return new Set()
}

function saveChecked(checked: Set<string>) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...checked]))
  } catch (_) {}
}

const mealById = new Map(mealsMock.map((m) => [m.id, m]))

export default function ShoppingList() {
  const location = useLocation()
  const mealIds = (location.state as { mealIds?: string[] } | null)?.mealIds
  const [checked, setChecked] = useState<Set<string>>(loadChecked)

  useEffect(() => {
    saveChecked(checked)
  }, [checked])

  const allIngredients = useMemo(() => {
    const list: { name: string; quantity?: number; unit?: string; supermarketIds?: string[] }[] = []
    const ids = mealIds && mealIds.length > 0 ? mealIds : []
    for (const id of ids) {
      const meal = mealById.get(id)
      if (meal) list.push(...meal.ingredients)
    }
    return list
  }, [mealIds])

  const aggregated = useMemo(
    () => aggregateIngredients(allIngredients),
    [allIngredients]
  )

  const toggle = (ingredientKeyToToggle: string) => {
    setChecked((prev) => {
      const next = new Set(prev)
      if (next.has(ingredientKeyToToggle)) next.delete(ingredientKeyToToggle)
      else next.add(ingredientKeyToToggle)
      return next
    })
  }

  const allChecked = useMemo(() => {
    if (aggregated.length === 0) return false
    return aggregated.every((ing) => checked.has(ingredientKey(ing)))
  }, [aggregated, checked])

  const cartIcon = (
    <span className="shopping-title-icon" aria-hidden>
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="9" cy="21" r="1" />
        <circle cx="20" cy="21" r="1" />
        <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
      </svg>
    </span>
  )

  if (!mealIds || mealIds.length === 0) {
    return (
      <div className="shopping">
        <h1 className="shopping-title">{cartIcon}Llista de la compra</h1>
        <p className="shopping-empty">
          Selecciona plats a la pàgina d'inici i fes clic a «Preparar llista de la compra» per generar la llista.
        </p>
        <Link to="/" className="shopping-back">Tornar a les idees de sopars</Link>
      </div>
    )
  }

  const selectedMeals = useMemo(() => {
    if (!mealIds?.length) return []
    return mealIds
      .map((id) => mealById.get(id))
      .filter((m): m is NonNullable<typeof m> => m != null)
  }, [mealIds])

  return (
    <div className="shopping">
      <h1 className="shopping-title">{cartIcon}Llista de la compra</h1>
      <p className="shopping-subtitle">
        Ingredients dels plats seleccionats, agrupats per on comprar-los. Marca el que vagis comprant.
      </p>
      {selectedMeals.length > 0 && (
        <section className="shopping-meals" aria-label="Plats seleccionats">
          <h2 className="shopping-meals-heading">Els teus plats</h2>
          <div className="shopping-meals-grid">
            {selectedMeals.map((meal) => (
              <Link key={meal.id} to={`/plat/${meal.id}`} className="shopping-meal-card">
                {meal.image ? (
                  <img src={meal.image} alt="" className="shopping-meal-card-image" loading="lazy" />
                ) : (
                  <div className="shopping-meal-card-placeholder">
                    {meal.emoji && <span aria-hidden>{meal.emoji}</span>}
                  </div>
                )}
                <span className="shopping-meal-card-name">{meal.name}</span>
              </Link>
            ))}
          </div>
        </section>
      )}
      {allChecked && aggregated.length > 0 && (
        <div className="shopping-done-banner" role="status">
          Ja ho tens tot! Bon profit 😋
        </div>
      )}
      {aggregated.length === 0 ? (
        <p className="shopping-empty">Cap ingredient en els plats seleccionats.</p>
      ) : (
        <div className="shopping-grid">
          {supermarkets.map((supermarket) => {
            const items = ingredientsBySupermarket(aggregated, supermarket.id)
            return (
              <section key={supermarket.id} className="shopping-block">
                <header className="shopping-block-header">
                  {supermarket.logo && (
                    <span className="shopping-block-logo-wrap">
                      <img
                        src={supermarket.logo}
                        alt=""
                        className="shopping-block-logo"
                      />
                    </span>
                  )}
                  <span className="shopping-block-name">{supermarket.name}</span>
                </header>
                {items.length === 0 ? (
                  <p className="shopping-block-empty">Cap ingredient assignat.</p>
                ) : (
                  <ul className="shopping-list">
                    {items.map((ing) => {
                      const listKey = itemKey(supermarket.id, ing)
                      const ingKey = ingredientKey(ing)
                      const isChecked = checked.has(ingKey)
                      const onlyHere = ing.supermarketIds.length === 1
                      return (
                        <li
                          key={listKey}
                          className={`shopping-item ${isChecked ? 'shopping-item--checked' : ''} ${onlyHere ? 'shopping-item--only-here' : ''}`}
                        >
                          <label className="shopping-item-label">
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => toggle(ingKey)}
                              className="shopping-item-checkbox"
                            />
                            <span className="shopping-item-text">
                              {ing.name}
                              {ing.quantity != null && (
                                <> — {ing.quantity}{ing.unit ? ` ${ing.unit}` : ''}</>
                              )}
                            </span>
                          </label>
                        </li>
                      )
                    })}
                  </ul>
                )}
              </section>
            )
          })}
        </div>
      )}
      <Link to="/" className="shopping-back">Tornar a les idees de sopars</Link>
    </div>
  )
}
