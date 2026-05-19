import { useState, useEffect } from 'react';

const useVideoSelection = (pollingInterval = 3000) => {
  const [session, setSession] = useState(null); // { playbackId, gameId }

  useEffect(() => {
    async function poll() {
      try {
        const token = sessionStorage.getItem('token');
        const response = await fetch('/lobby/active', {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        if (response.ok) {
          const data = await response.json();
          if (data && data.playbackId) {
            setSession({ playbackId: data.playbackId, gameId: data.gameId });
          }
        }
      } catch (error) {
        console.error('Error polling for active session:', error);
      }
    }

    void poll();
    const intervalId = setInterval(poll, pollingInterval);
    return () => clearInterval(intervalId);
  }, [pollingInterval]);

  return session;
};

export default useVideoSelection;
