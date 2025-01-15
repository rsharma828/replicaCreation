'use client'
import React from 'react'
import { useRouter } from 'next/navigation'
import { useScript } from '@/context/ScriptContext'

const Script = () => {
  const router = useRouter()
  const { scriptContent, setScriptContent, videoUrl } = useScript()

  const handleSaveScript = () => {
    if (!scriptContent.trim()) {
      alert('Please enter a script before proceeding')
      return
    }
    router.push('/uploadRep/script/result')
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white p-6">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="text-center">
          <h1 className="text-4xl font-bold mb-2 bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-purple-600">
            Create Your Script
          </h1>
          <p className="text-gray-600">Craft the perfect message for your video content</p>
        </div>
      
        {/* Video Preview Section */}
        <div className="bg-white p-8 rounded-2xl shadow-lg border border-gray-100">
          <h2 className="text-xl font-medium mb-4 text-gray-800">Your Video</h2>
          <div className="aspect-video bg-black rounded-xl overflow-hidden">
            <video 
              src={videoUrl}
              className="w-full h-full object-cover"
              controls
              playsInline
              controlsList="nodownload"
            />
          </div>
        </div>

        {/* Instructions Section */}
        <div className="mb-8 bg-white p-8 rounded-2xl shadow-lg border border-gray-100 hover:shadow-xl transition-shadow duration-300">
          <h2 className="text-2xl font-semibold mb-6 flex items-center">
            <span className="bg-blue-100 p-2 rounded-lg mr-3">
              📝
            </span>
            Script Writing Guidelines
          </h2>
          <div className="space-y-6">
            <section className="hover:bg-gray-50 p-4 rounded-xl transition-colors">
              <h3 className="text-xl font-medium mb-3 text-blue-700">Understanding Script Basics</h3>
              <p className="text-gray-700 mb-3">
                A script for Tavus is more than just words; it&apos;s the blueprint for your video content. Keep in mind:
              </p>
              <ul className="list-disc ml-6 space-y-2 text-gray-600">
                <li>Clarity: Keep it straightforward and easy to understand</li>
                <li>Tone: Match your brand voice</li>
                <li>Pacing: Consider speaking rhythm</li>
                <li>Engagement: Include audience interaction points</li>
              </ul>
            </section>

            <section className="hover:bg-gray-50 p-4 rounded-xl transition-colors">
              <h3 className="text-xl font-medium mb-3 text-blue-700">Writing Tips</h3>
              <ul className="list-disc ml-6 space-y-2 text-gray-600">
                <li>Start with a clear message or call to action</li>
                <li>Use natural, conversational language</li>
                <li>Include pauses for emphasis</li>
                <li>Keep content concise and focused</li>
              </ul>
            </section>
          </div>
        </div>

        {/* Script Input Section */}
        <div className="bg-white p-8 rounded-2xl shadow-lg border border-gray-100">
          <label htmlFor="script" className="block text-xl font-medium mb-4 text-gray-800">
            Your Script
          </label>
          <textarea
            id="script"
            value={scriptContent}
            onChange={(e) => setScriptContent(e.target.value)}
            className="w-full h-72 p-6 border rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 
            text-gray-700 text-lg resize-none shadow-inner bg-gray-50 hover:bg-white transition-colors"
            placeholder="Enter your script here..."
          />
          <div className="mt-6 flex justify-end">
            <button
              className="px-8 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl
              hover:from-blue-700 hover:to-blue-800 transition-all duration-300 shadow-md hover:shadow-lg
              flex items-center space-x-2 font-medium"
              onClick={handleSaveScript}
            >
              <span>Save Script</span>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Script