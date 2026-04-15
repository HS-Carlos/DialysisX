import { Route, Routes } from 'react-router-dom'
import Home from '../pages/Home.jsx'
import About from '../pages/About.jsx'
import NotFound from '../pages/NotFound.jsx'
import Login from '../pages/Login.jsx'
import Stream from '../pages/Stream.jsx'

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/about" element={<About />} />
      <Route path="/login" element={<Login />} />
      <Route path="/stream/:id" element={<Stream />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}

export default AppRoutes
