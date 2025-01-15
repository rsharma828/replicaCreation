'use client'
import React, { createContext, useContext, useState } from 'react'

interface ScriptContextType {
  videoUrl: string
  scriptContent: string
  setVideoUrl: (url: string) => void
  setScriptContent: (content: string) => void
}

const ScriptContext = createContext<ScriptContextType | undefined>(undefined)

export function ScriptProvider({ children }: { children: React.ReactNode }) {
  const [videoUrl, setVideoUrl] = useState('')
  const [scriptContent, setScriptContent] = useState('')

  return (
    <ScriptContext.Provider 
      value={{ 
        videoUrl, 
        scriptContent, 
        setVideoUrl, 
        setScriptContent,
      }}
    >
      {children}
    </ScriptContext.Provider>
  )
}

export function useScript() {
  const context = useContext(ScriptContext)
  if (!context) {
    throw new Error('useScript must be used within a ScriptProvider')
  }
  return context
}
