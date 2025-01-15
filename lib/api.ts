import axios, { AxiosError } from 'axios';

export interface Replica {
    REPLICA_ID: string;  // Added this field
    replica_id: string;
    replica_name: string;
    thumbnail_video_url?: string;
    training_progress: string;
    status: string;
    created_at: string;
    replica_type: string;
  }
  
  export interface ReplicaResponse {
    data: Replica[];
    total_count: number;
  }

interface ErrorResponse {
  data?: unknown;
  status?: number;
  message?: string;
}

export async function fetchReplicas(page: number = 1, limit: number = 31): Promise<ReplicaResponse | null> {
    const API_URL = "https://tavusapi.com/v2/replicas";
    const API_KEY = process.env.NEXT_PUBLIC_TAVUS_API_KEY || "<your-api-key>";
  
    try {
      const response = await axios.get(API_URL, {
        headers: {
          'x-api-key': API_KEY
        },
        params: {
          page,
          limit
        }
      });
  
      return response.data;
    } catch (error) {
      console.error('Error fetching replicas:', error);
      return null;
    }
  }

export async function getVideoUrl(apiKey: string, replicaId: string, script: string) {
  const BASE_URL = 'https://tavusapi.com/v2/videos';
  const POLL_INTERVAL = 10000; // 10 seconds
  const MAX_RETRIES = 18; // 3 minutes total (18 * 10 seconds)

  const config = {
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey
    }
  };

  try {
    const createResponse = await axios.post(BASE_URL, {
      replica_id: replicaId,
      script: script
    }, config);

    const videoId = createResponse.data.video_id;
    console.log('Video generation started:', videoId);

    let retries = 0;
    let delay = POLL_INTERVAL;

    while (retries < MAX_RETRIES) {
      await new Promise(resolve => setTimeout(resolve, delay));

      const statusResponse = await axios.get(`${BASE_URL}/${videoId}`, config);
      const { status, url, download_url } = statusResponse.data;

      console.log(`Status check ${retries + 1}/${MAX_RETRIES}: ${status}`);

      if (status === 'ready' && (url || download_url)) {
        return {
          streamUrl: url,
          downloadUrl: download_url,
          status: 'success'
        };
      }

      if (status === 'failed') {
        throw new Error('Video generation failed');
      }

      retries++;
      delay = Math.min(delay * 1.5, 30000);
    }

    throw new Error('Timeout: Video generation took too long');

  } catch (error) {
    if (error instanceof Error) {
      const axiosError = error as AxiosError<ErrorResponse>;
      return {
        status: 'error',
        message: error.message,
        details: axiosError.response?.data || error.message
      };
    }
    return {
      status: 'error',
      message: 'An unknown error occurred',
      details: 'Unable to process request'
    };
  }
}
