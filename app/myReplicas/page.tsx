"use client"
import React, { useEffect, useState } from 'react';
import axios from 'axios';

interface Persona {
  persona_id: string;
  persona_name: string;
  system_prompt: string;
  created_at: string;
  updated_at: string;
}

const MyReplicas = () => {
  const [personas, setPersonas] = useState<Persona[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPersonas = async () => {
      try {
        setIsLoading(true);
        const response = await axios.get('https://tavusapi.com/v2/personas', {
          headers: {
            'x-api-key': process.env.NEXT_PUBLIC_TAVUS_API_KEY || '',
          },
        });
        setPersonas(response.data.data);
      } catch (error) {
        console.error('Error fetching personas:', error);
        setError('Failed to load personas. Please try again later.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchPersonas();
  }, []);

  if (isLoading) {
    return (
      <div className="container mx-auto p-6 text-center">
        <p>Loading personas...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto p-6 text-center text-red-500">
        <p>{error}</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6">My AI Replicas</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {personas.map((persona) => (
          <div 
            key={persona.persona_id} 
            className="border rounded-lg p-4 shadow-md"
          >
            <h2 className="text-xl font-semibold">{persona.persona_name}</h2>
            <p className="text-gray-600 mt-2">{persona.system_prompt}</p>
            <div className="mt-2 text-sm text-gray-500">
              Created: {new Date(persona.created_at).toLocaleDateString()}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MyReplicas;