'use client'
import React, { useState, useEffect } from 'react'
import { useScript } from '@/context/ScriptContext'
import { useRouter } from 'next/navigation'

interface ReplicaResult {
  replica_id?: string;
  error?: string;
}

const ScriptResult = () => {
  const router = useRouter()
  const { videoUrl, scriptContent } = useScript()
  const [formData, setFormData] = useState({
    name: '',
    videoUrl: videoUrl || '', // Initialize with the current video URL
    modelType: 'PHOENIX',
    enhanceAudio: true,
    removeBackground: false,
    generateSubtitles: false,
    audioLanguage: 'en-US'
  })
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<ReplicaResult | null>(null)
  const [showModal, setShowModal] = useState(false)

  // Update formData when videoUrl changes
  useEffect(() => {
    setFormData(prev => ({
      ...prev,
      videoUrl: videoUrl || ''
    }))
  }, [videoUrl])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const createReplica = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setShowModal(true)
    
    try {
      const response = await fetch('https://api.tavus.io/phoenix/replicas', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${process.env.NEXT_PUBLIC_TAVUS_API_KEY}`
        },
        body: JSON.stringify(formData)
      })
      
      const data = await response.json()
      
      if (!response.ok) {
        throw new Error(data.message || 'Failed to create replica')
      }

      // Only store the replica_id
      setResult({ replica_id: data.replica_id })
      
      // Store replica_id in localStorage for future reference
      localStorage.setItem('lastReplicaId', data.replica_id)
      
    } catch (error) {
      console.error('Error creating replica:', error)
      setResult({ 
        error: error instanceof Error ? error.message : 'Failed to create replica' 
      })
    } finally {
      setLoading(false)
    }
  }

  if (!videoUrl || !scriptContent) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-xl text-gray-600">No video or script data available</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white p-6">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="text-center">
          <h1 className="text-4xl font-bold mb-2 bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-purple-600">
            Your Video Script
          </h1>
          <p className="text-gray-600">Review your video and script below</p>
        </div>

        {/* Video Section */}
        <div className="bg-white p-8 rounded-2xl shadow-lg border border-gray-100">
          <h2 className="text-xl font-medium mb-4 text-gray-800">Preview Video</h2>
          <div className="aspect-video bg-black rounded-xl overflow-hidden">
            <video 
              src={videoUrl}
              className="w-full h-full object-cover"
              controls
              autoPlay={false}
            />
          </div>
        </div>

        {/* Script Section */}
        <div className="bg-white p-8 rounded-2xl shadow-lg border border-gray-100">
          <h2 className="text-xl font-medium mb-4 text-gray-800">Script Content</h2>
          <div className="bg-gray-50 p-6 rounded-xl text-gray-700 whitespace-pre-wrap">
            {scriptContent}
          </div>
        </div>

        {/* Replica Creation Form */}
        <div className="bg-white p-8 rounded-2xl shadow-lg border border-gray-100">
          <h2 className="text-xl font-medium mb-4 text-gray-800">Create Replica</h2>
          <form onSubmit={createReplica} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                className="w-full px-4 py-2 border rounded-lg"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Video URL</label>
              <input
                type="url"
                name="videoUrl"
                value={formData.videoUrl}
                className="w-full px-4 py-2 border rounded-lg bg-gray-50"
                readOnly
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Audio Language</label>
                <select
                  name="audioLanguage"
                  value={formData.audioLanguage}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border rounded-lg"
                >
                  <option value="en-US">English (US)</option>
                  <option value="es-ES">Spanish</option>
                  <option value="fr-FR">French</option>
                  {/* Add more language options as needed */}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Model Type</label>
                <input
                  type="text"
                  name="modelType"
                  value={formData.modelType}
                  className="w-full px-4 py-2 border rounded-lg bg-gray-50"
                  readOnly
                />
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex items-center">
                <input
                  type="checkbox"
                  name="enhanceAudio"
                  checked={formData.enhanceAudio}
                  onChange={(e) => setFormData(prev => ({...prev, enhanceAudio: e.target.checked}))}
                  className="mr-2"
                />
                <label className="text-sm text-gray-700">Enhance Audio</label>
              </div>
              <div className="flex items-center">
                <input
                  type="checkbox"
                  name="removeBackground"
                  checked={formData.removeBackground}
                  onChange={(e) => setFormData(prev => ({...prev, removeBackground: e.target.checked}))}
                  className="mr-2"
                />
                <label className="text-sm text-gray-700">Remove Background</label>
              </div>
              <div className="flex items-center">
                <input
                  type="checkbox"
                  name="generateSubtitles"
                  checked={formData.generateSubtitles}
                  onChange={(e) => setFormData(prev => ({...prev, generateSubtitles: e.target.checked}))}
                  className="mr-2"
                />
                <label className="text-sm text-gray-700">Generate Subtitles</label>
              </div>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              {loading ? 'Creating...' : 'Create Replica'}
            </button>
          </form>
        </div>

        {/* Result Modal */}
        {showModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
            <div className="bg-white p-8 rounded-lg max-w-md w-full text-center">
              {loading ? (
                <div className="text-center">
                  <div className="animate-spin h-8 w-8 mx-auto mb-4 border-4 border-blue-600 border-t-transparent rounded-full"></div>
                  <h3 className="text-xl font-bold mb-2">Submitting Request</h3>
                  <p className="text-gray-600">Please wait...</p>
                </div>
              ) : result?.replica_id ? (
                <>
                  <div className="mb-8">
                    <div className="h-16 w-16 mx-auto mb-4 bg-green-100 rounded-full flex items-center justify-center">
                      <svg className="h-8 w-8 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <h3 className="text-xl font-bold mb-4">Training Request Submitted!</h3>
                    <div className="bg-blue-50 p-4 rounded-lg mb-6">
                      <p className="text-blue-800 font-medium mb-2">Important Information</p>
                      <ul className="text-sm text-blue-600 space-y-2">
                        <li>Training will take approximately 6-7 hours</li>
                        <li>You will be notified when the replica is ready</li>
                        <li>Replica ID: <span className="font-mono bg-blue-100 px-2 py-1 rounded">{result.replica_id}</span></li>
                      </ul>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <button
                      onClick={() => router.push('/')}
                      className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      Back to Home
                    </button>
                    <button
                      onClick={() => {
                        setShowModal(false)
                        setResult(null)
                      }}
                      className="w-full bg-gray-100 text-gray-700 py-3 rounded-lg hover:bg-gray-200 transition-colors"
                    >
                      Create Another Replica
                    </button>
                  </div>
                </>
              ) : null}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default ScriptResult