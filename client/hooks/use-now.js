import { useEffect, useState } from 'react';

// Ticking clock that starts from the server's render time, so the first client
// render matches the server HTML exactly (no hydration mismatch), then updates
// every second with the browser's clock.
const useNow = (renderedAt) => {
  const [now, setNow] = useState(() => renderedAt || Date.now());
  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  return now;
};

export default useNow;
