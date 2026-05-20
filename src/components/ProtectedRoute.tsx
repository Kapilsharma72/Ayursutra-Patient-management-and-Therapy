import React from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useApp } from '../store/appStore'

interface Props {
  children: React.ReactNode
  requiredRole?: 'admin' | 'practitioner' | 'therapist' | 'patient'
}

export default function ProtectedRoute({ children, requiredRole }: Props) {
  const { state } = useApp()
  const location = useLocation()
  const { currentUser } = state

  if (!currentUser) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  if (requiredRole && currentUser.role !== requiredRole) {
    return <Navigate to="/dashboard" replace />
  }

  return <>{children}</>
}
