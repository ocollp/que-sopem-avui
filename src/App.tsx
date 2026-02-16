import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom'
import Home from './pages/Home'
import Dish from './pages/Dish'
import ShoppingList from './pages/ShoppingList'
import './App.css'

export default function App() {
  return (
    <Router basename="/que-sopem-avui">
      <div className="app">
        <nav className="nav">
          <div className="nav-inner">
            <Link to="/" className="nav-logo">
              Què sopem avui?
            </Link>
            <div className="nav-links">
              <Link to="/llista-compra" className="nav-link">Llista de la compra</Link>
            </div>
          </div>
        </nav>
        <main className="main">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/plat/:mealId" element={<Dish />} />
            <Route path="/llista-compra" element={<ShoppingList />} />
          </Routes>
        </main>
      </div>
    </Router>
  )
}
