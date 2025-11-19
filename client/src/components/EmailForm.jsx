import { useState } from 'react'
import axios from 'axios'

const EmailForm = () => {
  const [formData, setFormData] = useState({
    to: '',
    subject: '',
    text: '',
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
      const response = await axios.post('/api/send-email', formData)
      
      if (response.data.success) {
        setMessage({
          type: 'success',
          text: response.data.message || 'Email sent successfully!',
          preview: response.data.preview || null,
        })
        // Reset form
        setFormData({
          to: '',
          subject: '',
          text: '',
        })
      } else {
        setMessage({
          type: 'error',
          text: response.data.message || 'Failed to send email',
          preview: null,
        })
      }
    } catch (error) {
      setMessage({
        type: 'error',
        text:
          error.response?.data?.message ||
          error.message ||
          'An error occurred while sending the email',
        preview: error.response?.data?.preview || null,
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="bg-white rounded-lg shadow-xl p-6 md:p-8">
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* To Email */}
        <div>
          <label
            htmlFor="to"
            className="block text-sm font-medium text-gray-700 mb-2"
          >
            To Email Address
          </label>
          <input
            type="email"
            id="to"
            name="to"
            value={formData.to}
            onChange={handleChange}
            required
            placeholder="recipient@example.com"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
          />
        </div>

        {/* Subject */}
        <div>
          <label
            htmlFor="subject"
            className="block text-sm font-medium text-gray-700 mb-2"
          >
            Subject
          </label>
          <input
            type="text"
            id="subject"
            name="subject"
            value={formData.subject}
            onChange={handleChange}
            required
            placeholder="Email subject"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
          />
        </div>

        {/* Message */}
        <div>
          <label
            htmlFor="text"
            className="block text-sm font-medium text-gray-700 mb-2"
          >
            Message
          </label>
          <textarea
            id="text"
            name="text"
            value={formData.text}
            onChange={handleChange}
            required
            rows="6"
            placeholder="Enter your message here..."
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all resize-none"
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
                {message.preview.message && (
                  <a
                    href={message.preview.message}
                    target="_blank"
                    rel="noreferrer"
                    className="text-indigo-600 underline font-semibold"
                  >
                    View Email Preview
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
              : 'bg-indigo-600 hover:bg-indigo-700 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2'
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
              Sending...
            </span>
          ) : (
            'Send Email'
          )}
        </button>
      </form>
    </div>
  )
}

export default EmailForm

