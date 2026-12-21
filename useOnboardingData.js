import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';

export const useOnboardingData = () => {
  const location = useLocation();
  const [initialData, setInitialData] = useState(null);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get('src') === 'simulator') {
      const data = {
        beds: Number(params.get('beds')),
        hasIcu: params.get('icu') === 'true',
        hasNabh: params.get('nabh') === 'true',
        tier: params.get('tier')
      };
      setInitialData(data);
      // Optional: Store in localStorage immediately so it survives a page refresh during auth
      localStorage.setItem('pendingOnboarding', JSON.stringify(data));
    }
  }, [location]);

  return initialData;
};