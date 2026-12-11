import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MotionConfig } from 'framer-motion';
import { HelmetProvider } from 'react-helmet-async';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'sonner';
import { ScrollProgressBar } from '@/components/animations/BackgroundEffects.jsx';
import CustomCursor from '@/components/common/CustomCursor.jsx';
import { ErrorBoundary } from '@/components/common/EmptyState.jsx';
import { TooltipProvider } from '@/components/ui/Tooltip.jsx';
import { AuthProvider } from '@/context/AuthContext.jsx';
import { ThemeProvider } from '@/context/ThemeContext.jsx';
import { useTheme } from '@/hooks/useTheme.js';
import AppRoutes from '@/routes/AppRoutes.jsx';

function createAppQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        refetchOnWindowFocus: false,
        staleTime: 30_000,
        retry(failureCount, error) {
          const status = error?.response?.status;
          if ([400, 401, 403, 404, 409, 422].includes(status)) {
            return false;
          }
          return failureCount < 1;
        },
      },
      mutations: {
        retry: false,
      },
    },
  });
}

function ThemedToaster() {
  const { resolvedTheme } = useTheme();
  return (
    <Toaster
      position="top-right"
      theme={resolvedTheme}
      richColors
      closeButton
      toastOptions={{
        duration: 4200,
        className: 'rounded-2xl border border-surface-border shadow-xl backdrop-blur-md',
      }}
    />
  );
}

const queryClient = createAppQueryClient();

export function App() {
  return (
    <ErrorBoundary>
      <HelmetProvider>
        <QueryClientProvider client={queryClient}>
          <MotionConfig reducedMotion="user">
            <ThemeProvider>
              <AuthProvider>
                <TooltipProvider delayDuration={200}>
                  <BrowserRouter>
                    <ScrollProgressBar />
                    <CustomCursor />
                    <AppRoutes />
                    <ThemedToaster />
                  </BrowserRouter>
                </TooltipProvider>
              </AuthProvider>
            </ThemeProvider>
          </MotionConfig>
        </QueryClientProvider>
      </HelmetProvider>
    </ErrorBoundary>
  );
}

export default App;
