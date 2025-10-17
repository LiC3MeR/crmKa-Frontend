import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/Login'
import Register from './pages/Register'
import BotsList from './pages/BotsList'
import EditorPage from './pages/EditorPage'
import PrivateRoute from './components/PrivateRoute'
import { useAuthStore } from './store/useAuthStore'

function App() {
  const { isAuthenticated } = useAuthStore()

  return (
    <BrowserRouter>
      <Routes>
        <Route 
          path="/login" 
          element={isAuthenticated ? <Navigate to="/" replace /> : <Login />} 
        />
        <Route 
          path="/register" 
          element={isAuthenticated ? <Navigate to="/" replace /> : <Register />} 
        />
        <Route
          path="/"
          element={
            <PrivateRoute>
              <BotsList />
            </PrivateRoute>
          }
        />
        <Route
          path="/editor/:botId"
          element={
            <PrivateRoute>
              <EditorPage />
            </PrivateRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  )
}

export default App

