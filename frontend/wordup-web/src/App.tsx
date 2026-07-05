import { useEffect } from 'react';
import { Toaster } from 'sonner';

import { useAppDispatch } from './app/hooks';
import { ThemeProvider, useTheme } from './app/theme';
import { ThemeToggle } from './components/common/ThemeToggle';
import { loadFromStorage } from './features/auth/authSlice';
import { AppRoutes } from './routes/AppRoutes';

function AppContent() {
  const dispatch = useAppDispatch();
  const { theme } = useTheme();

  useEffect(() => {
    dispatch(loadFromStorage());
  }, [dispatch]);

  return (
    <>
      <AppRoutes />
      <ThemeToggle />
      <Toaster richColors position="top-right" theme={theme} />
    </>
  );
}

function App() {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  );
}

export default App;
