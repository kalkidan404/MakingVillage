import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Bell, CalendarCheck2, Compass, Home, Moon, Plus, Sun, User } from 'lucide-react';
import { useAuth } from '../../app/AuthContext';
import { useTheme } from '../../app/ThemeProvider';
import { NotificationsModal } from '../../features/notifications/NotificationsModal';

export function Navbar() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { user, openAuthModal } = useAuth();
  const { resolved, toggleTheme } = useTheme();
  const [notifOpen, setNotifOpen] = useState(false);

  const isDiscover = pathname === '/discover';
  const isMyActivities = pathname === '/my-activities';
  const isProfile = pathname === '/profile';

  const handleCreateClick = () => {
    if (!user) {
      openAuthModal('login', () => navigate('/create'));
      return;
    }
    navigate('/create');
  };

  return (
    <>
      <header
        className="sticky top-0 z-40 border-b backdrop-blur-md"
        style={{
          backgroundColor: 'var(--mv-glass)',
          borderColor: 'var(--mv-border)',
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[68px] md:h-[82px] flex items-center justify-between gap-4">
          {/* Brand Wordmark */}
          <Link
            to="/"
            className="font-sans text-sm md:text-base font-bold tracking-[0.2em] uppercase flex items-center gap-2 shrink-0"
            style={{ color: 'var(--mv-ink)' }}
          >
            MAKEVILLAGE
          </Link>

          {/* Center Nav (Desktop) */}
          <nav className="hidden md:flex items-center gap-8 text-[13px] font-semibold">
            <Link
              to="/discover"
              className="relative py-2 transition-colors"
              style={{ color: isDiscover ? 'var(--mv-ink)' : 'var(--mv-body)' }}
            >
              Discover
              {isDiscover && (
                <span
                  className="absolute left-0 right-0 -bottom-0.5 h-0.5 rounded-full"
                  style={{ backgroundColor: 'var(--mv-terra)' }}
                />
              )}
            </Link>
            <Link
              to="/my-activities"
              onClick={(e) => {
                if (!user) {
                  e.preventDefault();
                  openAuthModal('login', () => navigate('/my-activities'));
                }
              }}
              className="relative py-2 transition-colors"
              style={{ color: isMyActivities ? 'var(--mv-ink)' : 'var(--mv-body)' }}
            >
              My activities
              {isMyActivities && (
                <span
                  className="absolute left-0 right-0 -bottom-0.5 h-0.5 rounded-full"
                  style={{ backgroundColor: 'var(--mv-terra)' }}
                />
              )}
            </Link>
          </nav>

          {/* Right Controls */}
          <div className="flex items-center gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={resolved === 'light' ? 'Switch to dark theme' : 'Switch to light theme'}
              title={resolved === 'light' ? 'Warm espresso (Dark)' : 'Warm porcelain (Light)'}
              className="w-10 h-10 rounded-full border flex items-center justify-center transition-colors cursor-pointer"
              style={{
                borderColor: 'var(--mv-border)',
                color: 'var(--mv-ink)',
                backgroundColor: 'var(--mv-card)',
              }}
            >
              {resolved === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            </button>

            {user && (
              <button
                type="button"
                onClick={() => setNotifOpen(true)}
                aria-label="Notifications"
                className="relative w-10 h-10 rounded-full border flex items-center justify-center transition-colors cursor-pointer"
                style={{
                  borderColor: 'var(--mv-border)',
                  color: 'var(--mv-ink)',
                  backgroundColor: 'var(--mv-card)',
                }}
              >
                <Bell className="w-4 h-4" />
                {user.unreadNotifications > 0 && (
                  <span
                    className="absolute top-2 right-2 w-2 h-2 rounded-full"
                    style={{ backgroundColor: 'var(--mv-terra)' }}
                  />
                )}
              </button>
            )}

            <button
              type="button"
              onClick={handleCreateClick}
              className="hidden sm:inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full text-[13px] font-semibold transition-opacity hover:opacity-90 cursor-pointer"
              style={{
                backgroundColor: 'var(--mv-cta-bg)',
                color: 'var(--mv-cta-fg)',
              }}
            >
              <Plus className="w-4 h-4" />
              Create
            </button>

            {user ? (
              <Link
                to="/profile"
                aria-label="View profile"
                className="w-10 h-10 rounded-full border overflow-hidden flex items-center justify-center shrink-0"
                style={{
                  borderColor: isProfile ? 'var(--mv-terra)' : 'var(--mv-border)',
                  backgroundColor: 'var(--mv-rose)',
                  color: 'var(--mv-ink)',
                }}
              >
                {user.profile?.avatarUrl ? (
                  <img
                    src={user.profile.avatarUrl}
                    alt={user.profile.displayName}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-sm font-bold">
                    {user.profile?.displayName?.[0]?.toUpperCase() ?? 'M'}
                  </span>
                )}
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => openAuthModal('login')}
                className="px-4 py-2 rounded-full border text-[13px] font-semibold transition-colors cursor-pointer"
                style={{
                  borderColor: 'var(--mv-border)',
                  color: 'var(--mv-ink)',
                  backgroundColor: 'var(--mv-card)',
                }}
              >
                Sign in
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Fixed Bottom Bar */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-[68px] border-t backdrop-blur-md px-3 flex items-center justify-around"
        style={{
          backgroundColor: 'var(--mv-glass)',
          borderColor: 'var(--mv-border)',
        }}
      >
        <Link
          to="/"
          className="flex flex-col items-center gap-1 text-[10px] font-semibold min-w-[52px]"
          style={{ color: pathname === '/' ? 'var(--mv-terra)' : 'var(--mv-body)' }}
        >
          <Home className="w-5 h-5" />
          <span>Home</span>
        </Link>

        <Link
          to="/discover"
          className="flex flex-col items-center gap-1 text-[10px] font-semibold min-w-[52px]"
          style={{ color: isDiscover ? 'var(--mv-terra)' : 'var(--mv-body)' }}
        >
          <Compass className="w-5 h-5" />
          <span>Discover</span>
        </Link>

        <button
          type="button"
          onClick={handleCreateClick}
          aria-label="Create activity"
          className="-mt-6 w-14 h-14 rounded-full flex items-center justify-center shadow-lg cursor-pointer"
          style={{
            backgroundColor: 'var(--mv-terra)',
            color: '#FFFDF9',
          }}
        >
          <Plus className="w-6 h-6" />
        </button>

        <Link
          to="/my-activities"
          onClick={(e) => {
            if (!user) {
              e.preventDefault();
              openAuthModal('login', () => navigate('/my-activities'));
            }
          }}
          className="flex flex-col items-center gap-1 text-[10px] font-semibold min-w-[52px]"
          style={{ color: isMyActivities ? 'var(--mv-terra)' : 'var(--mv-body)' }}
        >
          <CalendarCheck2 className="w-5 h-5" />
          <span>Plans</span>
        </Link>

        <Link
          to="/profile"
          onClick={(e) => {
            if (!user) {
              e.preventDefault();
              openAuthModal('login', () => navigate('/profile'));
            }
          }}
          className="flex flex-col items-center gap-1 text-[10px] font-semibold min-w-[52px]"
          style={{ color: isProfile ? 'var(--mv-terra)' : 'var(--mv-body)' }}
        >
          <User className="w-5 h-5" />
          <span>Profile</span>
        </Link>
      </nav>

      <NotificationsModal open={notifOpen} onClose={() => setNotifOpen(false)} />
    </>
  );
}
