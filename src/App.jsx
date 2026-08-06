// App.jsx — top-level component that wires the providers, router, and toast UI.

import { Toaster } from 'react-hot-toast'
import { AuthProvider } from './context/AuthContext'
import { ThemeProvider } from './context/ThemeContext'
import { LocationProvider } from './context/LocationContext'
import AppRouter from './routes/AppRouter'

const App = () => {
  return (
    <ThemeProvider>
      <AuthProvider>
        <LocationProvider>
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                borderRadius: '12px',
                background: '#1f2937',
                color: '#fff',
                fontSize: '14px',
                padding: '10px 14px',
              },
              success: { iconTheme: { primary: '#10b981', secondary: '#fff' } },
              error: { iconTheme: { primary: '#f43f5e', secondary: '#fff' } },
            }}
          />
          <AppRouter />
        </LocationProvider>
      </AuthProvider>
    </ThemeProvider>
  )
}

export default App
