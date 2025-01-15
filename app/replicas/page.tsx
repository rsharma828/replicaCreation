import ReplicaList from '@/components/Replicalist'
import React from 'react'
import { BackgroundBeamsWithCollision } from '@/components/ui/background-beams-with-collision'

const replicas = () => {
  return (
    <div className="w-full min-h-screen">
      <BackgroundBeamsWithCollision className="fixed inset-0" />
      <div className="relative z-10 p-6">
        <div className="flex justify-center items-center min-h-screen">
          <ReplicaList/>
        </div>
      </div>
    </div>
  )
}

export default replicas