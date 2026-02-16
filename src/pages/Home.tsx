import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { mealsMock } from '../data/mealsMock'
import type { MealCategory } from '../types'
import './Home.css'

const CATEGORY_LABELS: Record<MealCategory, string> = {
  vegetarian: 'Vegetarià',
  peix: 'Peix',
  carn: 'Carn',
}

function mealMatchesFilter(meal: { categories?: MealCategory[] }, activeFilters: Set<MealCategory>): boolean {
  if (activeFilters.size === 0) return true
  const cats = meal.categories ?? []
  return cats.some((c) => activeFilters.has(c))
}

export default function Home() {
  const navigate = useNavigate()
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const [luckyMeal, setLuckyMeal] = useState<{ id: string; name: string; emoji?: string } | null>(null)
  const [categoryFilters, setCategoryFilters] = useState<Set<MealCategory>>(new Set())

  const mealsToShow = useMemo(() => {
    if (categoryFilters.size === 0) return mealsMock
    return mealsMock.filter((m) => mealMatchesFilter(m, categoryFilters))
  }, [categoryFilters])

  const toggleCategory = (cat: MealCategory) => {
    setCategoryFilters((prev) => {
      const next = new Set(prev)
      if (next.has(cat)) next.delete(cat)
      else next.add(cat)
      return next
    })
  }

  const toggleMeal = (mealId: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (next.has(mealId)) next.delete(mealId)
      else next.add(mealId)
      return next
    })
  }

  const goToShoppingList = () => {
    navigate('/llista-compra', { state: { mealIds: [...selectedIds] } })
  }

  const clearSelection = () => {
    setSelectedIds(new Set())
    setLuckyMeal(null)
  }

  const tryLuck = () => {
    const pool = categoryFilters.size === 0
      ? mealsMock
      : mealsMock.filter((m) => mealMatchesFilter(m, categoryFilters))
    if (pool.length === 0) return
    const random = pool[Math.floor(Math.random() * pool.length)]
    setLuckyMeal({ id: random.id, name: random.name, emoji: random.emoji })
  }

  const addLuckyToSelection = () => {
    if (luckyMeal) {
      setSelectedIds((prev) => new Set(prev).add(luckyMeal.id))
      setLuckyMeal(null)
    }
  }

  const dismissLucky = () => {
    setLuckyMeal(null)
  }

  return (
    <div className={`home ${selectedIds.size > 0 ? 'home--has-selection' : ''}`}>
      <header className="home-hero">
        <h1 className="home-hero-title">Què sopem avui?</h1>
        <p className="home-hero-subtitle">
          Tria els plats que vols fer i prepara la llista de la compra per supermercat.
        </p>
      </header>

      <section className="home-luck" aria-label="Sorpren-me">
        <p className="home-luck-hint">No t'acabes de decidir?</p>
        <button type="button" className="home-btn home-btn-luck" onClick={tryLuck}>
          Sorpren-me
          <span className="home-btn-luck-icon" aria-hidden>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2v4M10 4h4M12 6v16" />
            </svg>
          </span>
        </button>
        {luckyMeal && (
          <div className="home-luck-result" role="status">
            <p className="home-luck-result-question">Vols afegir-lo a la llista?</p>
            <div className="home-luck-result-meal">
              <span className="home-luck-result-emoji" aria-hidden>{luckyMeal.emoji}</span>
              <span className="home-luck-result-name">{luckyMeal.name}</span>
            </div>
            <div className="home-luck-result-actions">
              <button type="button" className="home-btn home-btn-luck-add" onClick={addLuckyToSelection}>
                Afegir a la llista
              </button>
              <button type="button" className="home-btn home-btn-luck-dismiss" onClick={dismissLucky}>
                No, gràcies
              </button>
            </div>
          </div>
        )}
      </section>

      <section className="home-filters-wrap" aria-label="Filtrar per tipus">
        <span className="home-filters-label">Tipus de plat</span>
        <div className="home-filters">
          <button
            type="button"
            className={`home-filter-pill ${categoryFilters.size === 0 ? 'home-filter-pill--on' : ''}`}
            onClick={() => setCategoryFilters(new Set())}
            aria-pressed={categoryFilters.size === 0}
          >
            Tots
          </button>
          {(Object.keys(CATEGORY_LABELS) as MealCategory[]).map((cat) => (
            <button
              key={cat}
              type="button"
              className={`home-filter-pill ${categoryFilters.has(cat) ? 'home-filter-pill--on' : ''}`}
              onClick={() => toggleCategory(cat)}
              aria-pressed={categoryFilters.has(cat)}
            >
              {CATEGORY_LABELS[cat]}
            </button>
          ))}
        </div>
        <p className="home-filters-count">
          {mealsToShow.length} {mealsToShow.length === 1 ? 'plat' : 'plats'}
        </p>
      </section>

      {categoryFilters.size > 0 && mealsToShow.length === 0 && (
        <p className="home-filters-empty">Cap plat amb aquests filtres. Prova amb un altre tipus.</p>
      )}

      <h2 className="home-grid-heading">Tria els plats</h2>
      <div className="meal-grid">
        {mealsToShow.map((meal) => {
          const isSelected = selectedIds.has(meal.id)
          return (
            <article
              key={meal.id}
              className={`meal-card ${isSelected ? 'meal-card--selected' : ''}`}
            >
              <Link to={`/plat/${meal.id}`} className="meal-card-image-link">
                {meal.image ? (
                  <img src={meal.image} alt="" className="meal-card-image" loading="lazy" />
                ) : (
                  <div className="meal-card-image-placeholder">
                    {meal.emoji && <span className="meal-card-placeholder-emoji" aria-hidden>{meal.emoji}</span>}
                  </div>
                )}
                <span className="meal-card-emoji" aria-hidden>{meal.emoji}</span>
              </Link>
              <div className="meal-card-body">
                <Link to={`/plat/${meal.id}`} className="meal-card-title">
                  {meal.name}
                </Link>
                <button
                  type="button"
                  className={`meal-card-add ${isSelected ? 'meal-card-add--added' : ''}`}
                  onClick={() => toggleMeal(meal.id)}
                  aria-pressed={isSelected}
                  aria-label={isSelected ? `Treure ${meal.name} de la llista` : `Afegir ${meal.name} a la llista`}
                >
                  {isSelected ? (
                    <>
                      <span className="meal-card-add-icon" aria-hidden>✓</span>
                      Afegit
                    </>
                  ) : (
                    'Afegir a la llista'
                  )}
                </button>
              </div>
            </article>
          )
        })}
      </div>

      {selectedIds.size > 0 && (
        <div className="home-actions-sticky">
          <div className="home-actions-inner">
            <span className="home-actions-summary">
              {selectedIds.size} {selectedIds.size === 1 ? 'plat seleccionat' : 'plats seleccionats'}
            </span>
            <div className="home-actions-buttons">
              <button type="button" className="home-btn" onClick={goToShoppingList}>
                Preparar llista de la compra
              </button>
              <button type="button" className="home-btn home-btn-secondary" onClick={clearSelection}>
                Esborrar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
