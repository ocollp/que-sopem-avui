import { useParams, Link } from 'react-router-dom'
import { mealsMock } from '../data/mealsMock'
import { supermarkets } from '../data/supermarkets'
import './Dish.css'

export default function Dish() {
  const { mealId } = useParams<{ mealId: string }>()
  const meal = mealsMock.find((m) => m.id === mealId)

  if (!meal) {
    return (
      <div className="dish">
        <p className="dish-missing">No s'ha trobat aquest plat.</p>
        <Link to="/" className="dish-back">Tornar als sopars</Link>
      </div>
    )
  }

  const superById = new Map(supermarkets.map((s) => [s.id, s.name]))

  return (
    <div className="dish">
      {meal.image && (
        <div className="dish-hero">
          <img src={meal.image} alt="" className="dish-hero-image" />
          <div className="dish-hero-overlay" />
          <Link to="/" className="dish-back dish-back--over-hero">← Tornar als sopars</Link>
        </div>
      )}
      {!meal.image && <Link to="/" className="dish-back">← Tornar als sopars</Link>}
      <div className="dish-content">
        <h1 className="dish-name">
          {meal.emoji && <span className="dish-name-emoji" aria-hidden>{meal.emoji}</span>}
          {meal.name}
        </h1>
        {meal.description && (
          <p className="dish-desc">{meal.description}</p>
        )}
        <section className="dish-section">
        <h2 className="dish-section-title">Ingredients del plat</h2>
        <ul className="ingredient-list">
          {meal.ingredients.map((ing, i) => (
            <li key={i} className="ingredient-item">
              <span className="ingredient-name">
                {ing.name}
                {ing.quantity != null && (
                  <> — {ing.quantity}{ing.unit ? ` ${ing.unit}` : ''}</>
                )}
              </span>
              {ing.supermarketIds && ing.supermarketIds.length > 0 && (
                <span className="ingredient-where">
                  {ing.supermarketIds.map((id) => superById.get(id)).filter(Boolean).join(', ')}
                </span>
              )}
            </li>
          ))}
        </ul>
        </section>
      </div>
    </div>
  )
}
