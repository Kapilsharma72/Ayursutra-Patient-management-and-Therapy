import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center bg-[#fafaf8] p-8">
      <div className="max-w-md text-center">
        <p className="font-serif text-8xl font-bold text-amber-200 mb-4">404</p>
        <h1 className="font-serif text-2xl font-bold text-gray-900 mb-2">Page not found</h1>
        <p className="text-sm text-gray-500 mb-8">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <Link to="/" className="btn-primary">Go to Home</Link>
      </div>
    </div>
  )
}
