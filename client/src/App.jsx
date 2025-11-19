import MovieReviewForm from './components/MovieReviewForm'
import './App.css'

function App() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-red-50">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          <header className="text-center mb-8">
            <h1 className="text-5xl font-bold text-gray-800 mb-3">
              🎬 Movie Reviews
            </h1>
            <p className="text-gray-600 text-lg">
              Share your thoughts and opinions about movies
            </p>
            <p className="text-gray-500 text-sm mt-2">
              Submit your review and receive a confirmation email
            </p>
          </header>
          <MovieReviewForm />
        </div>
      </div>
    </div>
  )
}

export default App

