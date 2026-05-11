import { useState, useEffect } from 'react';

const useVideoSelection = (pollingInterval = 3000) => {
  const [selectedVideoId, setSelectedVideoId] = useState(null);

  useEffect(() => {
    const intervalId = setInterval(async () => {
      try {
        const token = sessionStorage.getItem('token');
        const response = await fetch('/api/routes/selected', {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        if (response.ok) {
          const data = await response.json();
          if (data && data.videoId) {
            setSelectedVideoId(data.videoId);
          }
        }
      } catch (error) {
        console.error('Error polling for video selection:', error);
      }
    }, pollingInterval);

    return () => clearInterval(intervalId);
  }, [pollingInterval]);

  return selectedVideoId;
};

export default useVideoSelection;
