import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from './app/ThemeProvider';
import { AuthProvider } from './app/AuthContext';
import { ToastProvider } from './app/ToastContext';
import { Navbar } from './components/layout/Navbar';
import { AuthModal } from './features/auth/AuthModal';
import { HomePage } from './features/home/HomePage';
import { DiscoverPage } from './features/discover/DiscoverPage';
import { ActivityDetailPage } from './features/activities/ActivityDetailPage';
import { CreateActivityPage } from './features/activities/CreateActivityPage';
import { MyActivitiesPage } from './features/participation/MyActivitiesPage';
import { ManageActivityPage } from './features/participation/ManageActivityPage';
import { ProfilePage } from './features/profile/ProfilePage';
import { PublicProfilePage } from './features/profile/PublicProfilePage';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
    },
  },
});

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <ToastProvider>
          <AuthProvider>
            <BrowserRouter>
              <div className="min-h-screen flex flex-col">
                <Navbar />
                <div className="flex-1">
                  <Routes>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/discover" element={<DiscoverPage />} />
                    <Route path="/activities/:id" element={<ActivityDetailPage />} />
                    <Route path="/activities/:id/edit" element={<CreateActivityPage />} />
                    <Route path="/activities/:id/manage" element={<ManageActivityPage />} />
                    <Route path="/create" element={<CreateActivityPage />} />
                    <Route path="/my-activities" element={<MyActivitiesPage />} />
                    <Route path="/profile" element={<ProfilePage />} />
                    <Route path="/users/:username" element={<PublicProfilePage />} />
                    <Route path="*" element={<Navigate to="/" replace />} />
                  </Routes>
                </div>
                <AuthModal />
              </div>
            </BrowserRouter>
          </AuthProvider>
        </ToastProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
