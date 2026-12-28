import { BrowserRouter, Routes, Route } from 'react-router-dom'
import AppLayout from './components/layout/AppLayout'
import LandingPage from './pages/LandingPage'
import HomeHub from './pages/HomeHub'
import PinDropGame from './games/pindrop/PinDropGame'
import CapitalsGame from './games/capitals/CapitalsGame'
import HigherOrLowerGame from './games/higher-or-lower/HigherOrLowerGame'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Pantalla de entrada sin cabecera */}
        <Route path="/" element={<LandingPage />} />

        {/* Resto de la app con el layout común */}
        <Route element={<AppLayout />}>
          <Route path="/hub" element={<HomeHub />} />
          <Route path="/play/pindrop" element={<PinDropGame />} />
          <Route path="/play/capitals" element={<CapitalsGame />} />
          <Route path="/play/higher-or-lower" element={<HigherOrLowerGame />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}