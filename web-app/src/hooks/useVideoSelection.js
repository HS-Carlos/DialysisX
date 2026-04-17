import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const useVideoSelection = (pollingInterval = 3000) => {
  const [selectedVideo, setSelectedVideo] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const intervalId = setInterval(async () => {
      try {
        // This will be the endpoint that returns the selected video for the current user/session
        const response = await fetch('/api/routes/selected'); 
        if (response.ok) {
          const data = await response.json();
          if (data && data.videoId) {
            setSelectedVideo(data.videoId);
            // Redirect to the stream page with the selected video ID
            navigate(`/stream/${data.videoId}`); 
          }
        }
      } catch (error) {
        console.error('Error polling for video selection:', error);
      }
    }, pollingInterval);

    // Cleanup interval on component unmount
    return () => clearInterval(intervalId);
  }, [pollingInterval, navigate]);

  return selectedVideo;
};

export default useVideoSelection;
