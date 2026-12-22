import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import EmojiQuiz from './pages/EmojiQuiz.tsx'
import GuessSong from './pages/GuessSong.tsx'
import Home from './pages/Home.tsx'
import Wheel from './pages/Wheel.tsx'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/wheel" element={<Wheel />} />
        <Route path="/emoji" element={<EmojiQuiz />} />
        <Route path="/song" element={<GuessSong />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
