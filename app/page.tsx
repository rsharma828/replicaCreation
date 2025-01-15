"use client"
import React from 'react';
import { useRouter } from 'next/navigation';
import { BackgroundBeamsWithCollision } from '../components/ui/background-beams-with-collision';

export default function Home() {
  const router = useRouter();

  return (
    <main className="container mx-auto p-6 relative overflow-hidden">
      <BackgroundBeamsWithCollision className="absolute inset-0 z-0" />
      <div className="relative z-10 p-6">
        <div className="flex justify-center items-center min-h-screen">
      <div className="flex flex-col md:flex-row gap-6 justify-center items-center min-h-[80vh] relative z-10">
        <div 
          onClick={() => router.push('/uploadRep')}
          className="w-80 h-48 border-2 border-gray-300 rounded-lg p-6 flex items-center justify-center cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition-all duration-300 shadow-md group"
        >
          <h2 className="text-xl font-semibold text-gray-800 group-hover:scale-110 transition-transform duration-300">Create Own AI Replica</h2>
        </div>

        <div 
          onClick={() => router.push('/replicas')}
          className="w-80 h-48 border-2 border-gray-300 rounded-lg p-6 flex items-center justify-center cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition-all duration-300 shadow-md group"
        >
          <h2 className="text-xl font-semibold text-gray-800 group-hover:scale-110 transition-transform duration-300">Existing Replicas</h2>
        </div>

        <div 
          onClick={() => router.push('/myReplicas')}
          className="w-80 h-48 border-2 border-gray-300 rounded-lg p-6 flex items-center justify-center cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition-all duration-300 shadow-md group"
        >
          <h2 className="text-xl font-semibold text-gray-800 group-hover:scale-110 transition-transform duration-300">Using My Own AI Replicas</h2>
        </div>
      </div>
      </div>
      </div>
    </main>
  );
}
