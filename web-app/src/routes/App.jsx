import { BrowserRouter } from 'react-router-dom'
import MainLayout from '../components/layout/MainLayout.jsx'
import AppRoutes from './index.jsx'

function App() {
  return (
    <BrowserRouter>
      <MainLayout>
        <AppRoutes />
      </MainLayout>
    </BrowserRouter>
  )
}

export default App
