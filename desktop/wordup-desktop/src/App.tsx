import { useEffect } from 'react';
import { Toaster } from 'sonner';

import { useAppDispatch } from './app/hooks';
import { loadFromStorage } from './features/auth/authSlice';
import { AppRoutes } from './routes/AppRoutes';

function App() {
  const dispatch = useAppDispatch();

  useEffect(() => {
    dispatch(loadFromStorage());
  }, [dispatch]);

  return (
    <>
      <AppRoutes />
      <Toaster richColors position="top-right" />
    </>
  );
}

export default App;
