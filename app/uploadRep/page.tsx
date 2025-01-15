"use client";
import React, { useState } from "react";
import { FileUpload } from "@/components/ui/file-upload";
import { motion } from "framer-motion";
import { useRouter } from 'next/navigation';
import { useScript } from '@/context/ScriptContext';

interface ChecklistItem {
  id: string;
  label: string;
  checked: boolean;
}

const UploadRep = () => {
  const [files, setFiles] = useState<File[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [showChecklist, setShowChecklist] = useState(false);
  const [checklist, setChecklist] = useState<ChecklistItem[]>([
    { id: 'consent', label: 'Video contains consent statement', checked: false },
    { id: 'resolution', label: 'Video resolution is 1080p or higher', checked: false },
    { id: 'size', label: 'File size is under 700MB', checked: false },
    { id: 'lighting', label: 'Good lighting and clear audio', checked: false },
  ]);
  const [uploadedUrls, setUploadedUrls] = useState<{
    url: string;
    baseUrl: string;
    expiresAt: string;
  } | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const router = useRouter();
  const { setVideoUrl } = useScript();

  const handleChecklistChange = (id: string) => {
    setChecklist(prev => 
      prev.map(item => 
        item.id === id ? { ...item, checked: !item.checked } : item
      )
    );
  };

  const isChecklistComplete = () => checklist.every(item => item.checked);

  const handleFileUpload = async (files: File[]) => {
    if (files.length > 1) {
      alert('Please upload only one video file at a time.');
      return;
    }

    if (files.length === 1) {
      // Validate file type
      const file = files[0];
      if (!file.type.startsWith('video/')) {
        alert('Please upload a valid video file.');
        return;
      }

      setFiles(files);
      setShowChecklist(true);
    }
  };

  const startUpload = async () => {
    if (!isChecklistComplete()) {
      alert('Please confirm all requirements. Your video might get rejected otherwise.');
      return;
    }

    setShowChecklist(false);
    setIsUploading(true);
    setUploadProgress(0);
    
    const formData = new FormData();
    formData.append('file', files[0]);

    try {
      const xhr = new XMLHttpRequest();
      xhr.open('POST', '/api/uploadfile', true);

      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable) {
          const progress = Math.round((event.loaded / event.total) * 100);
          setUploadProgress(progress);
        }
      };

      xhr.onload = async () => {
        if (xhr.status === 200) {
          const data = JSON.parse(xhr.response);
          if (data.success) {
            setUploadedUrls({
              url: data.url,
              baseUrl: data.baseUrl,
              expiresAt: data.expiresAt
            });
            
            const expirationDate = new Date(data.expiresAt).toLocaleString();
            alert(`Video uploaded successfully!\n\nAccess URL: ${data.url}\n\nThis link will expire on: ${expirationDate}`);
            
            setVideoUrl(data.url);
            setTimeout(() => {
              router.push('/uploadRep/script'); 
            }, 1000);
          }
        } else {
          throw new Error('Upload failed');
        }
      };

      xhr.onerror = () => {
        throw new Error('Upload failed');
      };

      xhr.send(formData);
    } catch (error) {
      console.error('Upload failed:', error);
      alert('Failed to upload file');
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="w-full max-w-5xl mx-auto min-h-screen p-8 bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-black"
    >
      <motion.h1 
        initial={{ y: -20 }}
        animate={{ y: 0 }}
        className="text-4xl font-bold mb-12 text-center bg-gradient-to-r from-blue-600 to-purple-600 text-transparent bg-clip-text"
      >
        Create Your AI Replica
      </motion.h1>
      
      <div className="grid md:grid-cols-2 gap-8">
        {/* Left Column: Instructions */}
        <div className="space-y-6">
          <motion.div 
            initial={{ x: -50 }}
            animate={{ x: 0 }}
            className="p-6 bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-700"
          >
            <div className="flex items-center mb-4">
              <div className="w-8 h-8 bg-yellow-500 rounded-full flex items-center justify-center mr-3">
                <span className="text-white font-bold">1</span>
              </div>
              <h2 className="text-xl font-bold">Required Consent</h2>
            </div>
            <div className="p-4 bg-yellow-50 dark:bg-yellow-900/30 rounded-lg border-l-4 border-yellow-500">
              <p className="text-sm text-gray-700 dark:text-gray-300">
                &quot;I, [FULL NAME], am currently speaking and give consent to Tavus to create an AI clone of me by using the audio and video samples I provide. I understand that this AI clone can be used to create videos that look and sound like me.&quot;
              </p>
            </div>
          </motion.div>

          <motion.div 
            initial={{ x: -50 }}
            animate={{ x: 0 }}
            transition={{ delay: 0.1 }}
            className="p-6 bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-700"
          >
            <div className="flex items-center mb-4">
              <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center mr-3">
                <span className="text-white font-bold">2</span>
              </div>
              <h2 className="text-xl font-bold">Script Guidelines</h2>
            </div>
            <ul className="space-y-3">
              <li className="text-gray-700 dark:text-gray-300 pl-4 border-l-2 border-blue-500">
                No predefined script beyond the consent statement
              </li>
              <li className="text-gray-700 dark:text-gray-300 pl-4 border-l-2 border-blue-500">
              Utilize high-definition recording equipment, ensure proper lighting, and maintain focus on your face and upper body. Aim for a quiet, well-lit setting, and speak naturally.
              </li>
            </ul>
          </motion.div>

          <motion.div 
            initial={{ x: -50 }}
            animate={{ x: 0 }}
            transition={{ delay: 0.2 }}
            className="p-6 bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-700"
          >
            <div className="flex items-center mb-4">
              <div className="w-8 h-8 bg-purple-500 rounded-full flex items-center justify-center mr-3">
                <span className="text-white font-bold">3</span>
              </div>
              <h2 className="text-xl font-bold">Recording Tips</h2>
            </div>
            <ul className="space-y-3">
              <li className="flex items-center space-x-3 text-gray-700 dark:text-gray-300">
                <span className="text-xl">🎥</span>
                <span>Use high-definition recording equipment</span>
              </li>
              <li className="flex items-center space-x-3 text-gray-700 dark:text-gray-300">
                <span className="text-xl">💡</span>
                <span>Ensure proper lighting on your face</span>
              </li>
              <li className="flex items-center space-x-3 text-gray-700 dark:text-gray-300">
                <span className="text-xl">🎬</span>
                <span>Focus on face and upper body</span>
              </li>
              <li className="flex items-center space-x-3 text-gray-700 dark:text-gray-300">
                <span className="text-xl">🔇</span>
                <span>Choose a quiet, well-lit setting</span>
              </li>
            </ul>
          </motion.div>
        </div>

        {/* Right Column: Upload Section */}
        <motion.div 
          initial={{ x: 50 }}
          animate={{ x: 0 }}
          className="space-y-6"
        >
          <div className="p-6 bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-700">
            <div className="flex items-center mb-4">
              <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center mr-3">
                <span className="text-white font-bold">4</span>
              </div>
              <h2 className="text-xl font-bold">Upload Video</h2>
            </div>
            <div className="bg-gray-50 dark:bg-gray-700/50 p-6 rounded-xl border-2 border-dashed border-gray-300 dark:border-gray-600">
              <FileUpload onChange={handleFileUpload} />
            </div>
          </div>

          {files.length > 0 && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-4 bg-green-50 dark:bg-green-900/30 rounded-xl border border-green-200 dark:border-green-800"
            >
              <div className="flex items-center space-x-2">
                <svg className="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                </svg>
                <p className="text-green-700 dark:text-green-300 font-medium">
                  {files[0].name}
                </p>
              </div>
            </motion.div>
          )}

          <div className="p-4 bg-blue-50 dark:bg-blue-900/30 rounded-xl border border-blue-200 dark:border-blue-800">
            <div className="flex items-center space-x-2">
              <svg className="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p className="text-sm text-blue-700 dark:text-blue-300">
                For best results, ensure good lighting and clear audio
              </p>
            </div>
          </div>

          {files.length > 0 && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-6"
            >
              <button
                onClick={() => setShowChecklist(true)} // Add this onClick handler
                disabled={isUploading}
                className="w-full py-3 px-6 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl font-semibold hover:from-blue-700 hover:to-purple-700 transition-all shadow-lg flex items-center justify-center space-x-2"
              >
                {isUploading ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <span>Uploading...</span>
                  </>
                ) : (
                  <span>Create Your Replica →</span>
                )}
              </button>
            </motion.div>
          )}

          {/* Checklist Popup */}
          {showChecklist && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50"
            >
              <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-xl max-w-md w-full mx-4">
                <h3 className="text-xl font-bold mb-4">Video Requirements Checklist</h3>
                <div className="space-y-3">
                  {checklist.map(item => (
                    <label key={item.id} className="flex items-center space-x-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={item.checked}
                        onChange={() => handleChecklistChange(item.id)}
                        className="form-checkbox h-5 w-5 text-blue-600 rounded border-gray-300"
                      />
                      <span className="text-gray-700 dark:text-gray-300">{item.label}</span>
                    </label>
                  ))}
                </div>
                <div className="mt-6 flex space-x-3">
                  <button
                    onClick={startUpload}
                    disabled={!isChecklistComplete()}
                    className={`flex-1 py-2 px-4 rounded-lg ${
                      isChecklistComplete()
                        ? 'bg-blue-600 hover:bg-blue-700 text-white'
                        : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    }`}
                  >
                    Start Upload
                  </button>
                  <button
                    onClick={() => {
                      setShowChecklist(false);
                      setFiles([]);
                    }}
                    className="py-2 px-4 bg-gray-200 hover:bg-gray-300 rounded-lg"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {/* Upload Progress Popup */}
          {isUploading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50"
            >
              <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-xl max-w-sm w-full mx-4">
                <div className="flex flex-col items-center">
                  {!uploadedUrls ? (
                    <>
                      <div className="w-full bg-gray-200 rounded-full h-2.5 mb-4">
                        <div 
                          className="bg-blue-600 h-2.5 rounded-full transition-all duration-300"
                          style={{ width: `${uploadProgress}%` }}
                        ></div>
                      </div>
                      <p className="text-gray-700 dark:text-gray-300 text-center">
                        Uploading... {uploadProgress}%
                      </p>
                    </>
                  ) : (
                    <div className="space-y-4 w-full">
                      <h3 className="font-bold text-lg">Upload Successful!</h3>
                      <div className="bg-gray-50 dark:bg-gray-700 p-3 rounded-lg text-sm break-all">
                        <p className="font-medium mb-1">Access URL:</p>
                        <a href={uploadedUrls.url} target="_blank" rel="noopener noreferrer" 
                          className="text-blue-600 hover:underline">
                          {uploadedUrls.url}
                        </a>
                        <p className="mt-2 text-gray-500 dark:text-gray-400">
                          Expires: {new Date(uploadedUrls.expiresAt).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </motion.div>
      </div>
    </motion.div>
  );
}

export default UploadRep;
