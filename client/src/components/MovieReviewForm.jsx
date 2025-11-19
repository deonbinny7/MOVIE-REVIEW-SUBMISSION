import { useState } from 'react'
import axios from 'axios'

const MovieReviewForm = () => {
  const [formData, setFormData] = useState({
    userEmail: '',
    movieTitle: '',
    rating: '',
    review: '',
  })
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState({ type: '', text: '', preview: null })

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
    // Clear message when user starts typing
    if (message.text) {
      setMessage({ type: '', text: '', preview: null })
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setMessage({ type: '', text: '', preview: null })

    try {
      const response = await axios.post('/api/submit-review', formData)
      
      if (response.data.success) {
        setMessage({
          type: 'success',
          text:
            response.data.message ||
            'Review submitted successfully! Check your email for confirmation.',
          preview: response.data.preview || null,
        })
        // Reset form
        setFormData({
          userEmail: '',
          movieTitle: '',
          rating: '',
          review: '',
        })
      } else {
        setMessage({
          type: 'error',
          text: response.data.message || 'Failed to submit review',
          preview: null,
        })
      }
    } catch (error) {
      setMessage({
        type: 'error',
        text:
          error.response?.data?.message ||
          error.message ||
          'An error occurred while submitting the review',
        preview: error.response?.data?.preview || null,
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="bg-white rounded-lg shadow-xl p-6 md:p-8">
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* User Email */}
        <div>
          <label
            htmlFor="userEmail"
            className="block text-sm font-medium text-gray-700 mb-2"
          >
            Your Email Address <span className="text-red-500">*</span>
          </label>
          <input
            type="email"
            id="userEmail"
            name="userEmail"
            value={formData.userEmail}
            onChange={handleChange}
            required
            placeholder="your.email@example.com"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all"
          />
        </div>

        {/* Movie Title */}
        <div>
          <label
            htmlFor="movieTitle"
            className="block text-sm font-medium text-gray-700 mb-2"
          >
            Movie Title <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            id="movieTitle"
            name="movieTitle"
            value={formData.movieTitle}
            onChange={handleChange}
            required
            placeholder="Enter the movie title"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all"
          />
        </div>

        {/* Rating */}
        <div>
          <label
            htmlFor="rating"
            className="block text-sm font-medium text-gray-700 mb-2"
          >
            Rating (out of 10)
          </label>
          <select
            id="rating"
            name="rating"
            value={formData.rating}
            onChange={handleChange}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all"
          >
            <option value="">Select a rating (optional)</option>
            <option value="10">10 - Masterpiece</option>
            <option value="9">9 - Excellent</option>
            <option value="8">8 - Very Good</option>
            <option value="7">7 - Good</option>
            <option value="6">6 - Above Average</option>
            <option value="5">5 - Average</option>
            <option value="4">4 - Below Average</option>
            <option value="3">3 - Poor</option>
            <option value="2">2 - Very Poor</option>
            <option value="1">1 - Terrible</option>
          </select>
        </div>

        {/* Review */}
        <div>
          <label
            htmlFor="review"
            className="block text-sm font-medium text-gray-700 mb-2"
          >
            Your Review <span className="text-red-500">*</span>
          </label>
          <textarea
            id="review"
            name="review"
            value={formData.review}
            onChange={handleChange}
            required
            rows="8"
            placeholder="Share your thoughts about the movie... What did you like? What didn't you like? Would you recommend it?"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all resize-none"
          />
        </div>

        {/* Message Display */}
        {message.text && (
          <div
            className={`p-4 rounded-lg ${
              message.type === 'success'
                ? 'bg-green-50 text-green-800 border border-green-200'
                : 'bg-red-50 text-red-800 border border-red-200'
            }`}
          >
            <p>{message.text}</p>
            {message.preview && (
              <div className="mt-3 text-sm text-gray-700 space-y-1">
                <p className="font-medium">
                  Test Mode: Emails were sent via Ethereal. Preview them:
                </p>
                {message.preview.confirmation && (
                  <a
                    href={message.preview.confirmation}
                    target="_blank"
                    rel="noreferrer"
                    className="text-purple-600 underline font-semibold"
                  >
                    View Confirmation Email
                  </a>
                )}
                {message.preview.notification && (
                  <a
                    href={message.preview.notification}
                    target="_blank"
                    rel="noreferrer"
                    className="text-purple-600 underline font-semibold block"
                  >
                    View Admin Notification
                  </a>
                )}
                {message.preview.note && (
                  <p className="text-xs text-gray-500">{message.preview.note}</p>
                )}
              </div>
            )}
          </div>
        )}

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading}
          className={`w-full py-3 px-4 rounded-lg font-semibold text-white transition-all ${
            loading
              ? 'bg-gray-400 cursor-not-allowed'
              : 'bg-purple-600 hover:bg-purple-700 focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 transform hover:scale-105'
          }`}
        >
          {loading ? (
            <span className="flex items-center justify-center">
              <svg
                className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                ></circle>
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                ></path>
              </svg>
              Submitting...
            </span>
          ) : (
            '🎬 Submit Review'
          )}
        </button>
      </form>
    </div>
  )
}

export default MovieReviewForm

