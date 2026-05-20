import React from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import { registerSW } from 'virtual:pwa-register'
import './index.css'
import { AppProvider } from './store/appStore'
import App from './App'
import Home from './pages/Home'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import ScheduleDemo from './pages/ScheduleDemo'
import RecordsDemo from './pages/RecordsDemo'
import PatientRegistration from './pages/PatientRegistration'
import Appointments from './pages/Appointments'
import StaffManagement from './pages/StaffManagement'
import Inventory from './pages/Inventory'
import PatientPortal from './pages/PatientPortal'
import ErrorBoundary from './components/ErrorBoundary'
import ProtectedRoute from './components/ProtectedRoute'
import NotFound from './pages/NotFound'

// Lazy-loaded heavy page components (M6.1)
const ModelAccuracyHeatmap = React.lazy(() => import('./pages/ModelAccuracyHeatmap'))
const Analytics = React.lazy(() => import('./pages/Analytics'))
const TherapyCycle = React.lazy(() => import('./pages/TherapyCycle'))
const DietPlannerDemo = React.lazy(() => import('./pages/DietPlannerDemo'))

const router = createBrowserRouter([
  {
    path: '/',
    element: <App />,
    children: [
      { index: true, element: <Home /> },
      { path: 'login', element: <Login /> },
      { path: 'dashboard', element: <ProtectedRoute><Dashboard /></ProtectedRoute> },
      { path: 'register', element: <ProtectedRoute><PatientRegistration /></ProtectedRoute> },
      { path: 'schedule', element: <ProtectedRoute><ScheduleDemo /></ProtectedRoute> },
      { path: 'appointments', element: <ProtectedRoute><Appointments /></ProtectedRoute> },
      { path: 'cycle', element: <ProtectedRoute><TherapyCycle /></ProtectedRoute> },
      { path: 'diet', element: <ProtectedRoute><DietPlannerDemo /></ProtectedRoute> },
      { path: 'records', element: <ProtectedRoute><RecordsDemo /></ProtectedRoute> },
      { path: 'staff', element: <ProtectedRoute><StaffManagement /></ProtectedRoute> },
      { path: 'inventory', element: <ProtectedRoute><Inventory /></ProtectedRoute> },
      { path: 'analytics', element: <ProtectedRoute><Analytics /></ProtectedRoute> },
      { path: 'heatmap', element: <ProtectedRoute><ModelAccuracyHeatmap /></ProtectedRoute> },
      { path: 'portal', element: <ProtectedRoute requiredRole="patient"><PatientPortal /></ProtectedRoute> },
      { path: '*', element: <NotFound /> },
    ],
  },
])

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <AppProvider>
      <ErrorBoundary>
        <React.Suspense fallback={<div className="min-h-screen flex items-center justify-center text-gray-400">Loading…</div>}>
          <RouterProvider router={router} />
        </React.Suspense>
      </ErrorBoundary>
    </AppProvider>
  </React.StrictMode>
)

try {
  registerSW({ immediate: true })
} catch (err) {
  console.warn('[PWA] Service worker registration failed:', err)
}
