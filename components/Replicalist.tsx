"use client"

import React, { useEffect, useState } from "react";
import { fetchReplicas, Replica, getVideoUrl } from "@/lib/api";
import VideoCard from "./VideoCard";

export default function ReplicaList() {
  const [replicas, setReplicas] = useState<Replica[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState<number>(1);
  const [hasMore, setHasMore] = useState<boolean>(true);
  const [loadingMore, setLoadingMore] = useState<boolean>(false);
  const [selectedVideos, setSelectedVideos] = useState<Set<string>>(new Set());
  const [popupVisible, setPopupVisible] = useState<boolean>(false);
  const [hostedUrl, setHostedUrl] = useState<string | null>(null);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  // Removed unused uploadedFileUrl state

  const loadReplicas = async (pageNum: number) => {
    const isInitialLoad = pageNum === 1;
    if (isInitialLoad) {
      setLoading(true);
    } else {
      setLoadingMore(true);
    }

    try {
      const data = await fetchReplicas(pageNum);
      if (data && data.data) {
        const validReplicas = data.data.filter(replica => 
          replica.status !== 'deprecated' && 
          !replica.replica_name.toLowerCase().includes('deprecated') &&
          replica.thumbnail_video_url
        );
        if (pageNum === 1) {
          setReplicas(validReplicas);
        } else {
          setReplicas(prev => [...prev, ...validReplicas]);
        }
        setHasMore(validReplicas.length === 10); // Assuming 10 is the limit
      } else {
        setError("No replicas data available");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch replicas");
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  useEffect(() => {
    loadReplicas(1);
  }, []);

  const handleLoadMore = () => {
    const nextPage = page + 1;
    setPage(nextPage);
    loadReplicas(nextPage);
  };

  const handleVideoSelect = (replicaId: string, selected: boolean) => {
    setSelectedVideos(prev => {
      const newSet = new Set(prev);
      if (selected) {
        newSet.add(replicaId);
      } else {
        newSet.delete(replicaId);
      }
      return newSet;
    });
  };

  const handleSubmit = async () => {
    const script = (document.querySelector('textarea') as HTMLTextAreaElement).value;
    if (selectedVideos.size === 0 || !script) {
      alert('Please select at least one video and enter a script.');
      return;
    }

    const apiKey = process.env.NEXT_PUBLIC_TAVUS_API_KEY || "<your-api-key>";
    const replicaId = Array.from(selectedVideos)[0]; // Assuming only one video is selected

    try {
      setPopupVisible(true);
      const result = await getVideoUrl(apiKey, replicaId, script);
      if (result.status === 'success') {
        setHostedUrl(result.streamUrl);
        setDownloadUrl(result.downloadUrl);
        setTimeout(() => {
          window.location.href = result.downloadUrl;
        }, 15000); // Redirect after 15 seconds
      } else {
        alert(`Error: ${result.message}`);
      }
    } catch (error) {
      console.error('Unexpected error:', error);
    } finally {
      setPopupVisible(false);
    }
  };

  if (loading) {
    return <p>Loading replicas...</p>;
  }

  if (error) {
    return <p>Error: {error}</p>;
  }

  if (replicas.length === 0) {
    return <p>No replicas available.</p>;
  }

  return (
    <div className="container py-8">
      <h1 className="text-2xl font-bold mb-6 text-center">Replica List</h1>
      <div className="flex flex-wrap">
        {replicas.map((replica) => (
          <div key={replica.replica_id} className="w-full sm:w-1/3 lg:w-1/3 p-2">
            <VideoCard
              key={replica.replica_id}
              videoUrl={replica.thumbnail_video_url || ''}
              name={replica.replica_name}
              onSelect={(selected) => handleVideoSelect(replica.replica_id, selected)}
            />
          </div>
        ))}
      </div>

      {/* Load More Button */}
      {hasMore && (
        <div className="my-8 text-center">
          <button
            onClick={handleLoadMore}
            disabled={loadingMore}
            className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-blue-300"
          >
            {loadingMore ? 'Loading...' : 'Load More'}
          </button>
        </div>
      )}

      {/* Input Box Section */}
      <div className="mt-8 flex justify-center">
        <textarea
          placeholder="Type your script here..."
          className="w-3/4 p-6 h-32 border border-gray-300 rounded-md align-top"
        />
      </div>

      {/* Submit Button */}
      <div className="mt-4 text-center">
        <button
          onClick={handleSubmit}
          className="px-6 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
        >
          Submit
        </button>
      </div>


     

      {/* Popup */}
      {popupVisible && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50">
          <div className="bg-white p-6 rounded-md shadow-md">
            <p>Generating video... Please wait.</p>
            {hostedUrl && (
              <p>
                Hosted URL: <a href={hostedUrl} target="_blank" rel="noopener noreferrer">{hostedUrl}</a>
              </p>
            )}
            {downloadUrl && (
              <p>
                Download URL: <a href={downloadUrl} target="_blank" rel="noopener noreferrer">{downloadUrl}</a>
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}