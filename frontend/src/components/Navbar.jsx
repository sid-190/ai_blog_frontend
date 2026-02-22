import { useState, useRef, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-hot-toast';
import { formatDistanceToNow } from 'date-fns';
import useAuth from '../hooks/useAuth';
import { logout } from '../store/slices/authSlice';
import {
  fetchNotifications,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  clearNotifications,
} from '../store/slices/notificationSlice';

const BellIcon = () => (
  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
      d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
  </svg>
);

const HeartIcon = () => (
  <svg className="w-3.5 h-3.5 text-red-500 inline mb-0.5" fill="currentColor" viewBox="0 0 20 20">
    <path d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" />
  </svg>
);

const CommentIcon = () => (
  <svg className="w-3.5 h-3.5 text-primary-500 inline mb-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
      d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
  </svg>
);

const Navbar = () => {
  const { user, isAuthenticated } = useAuth();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { notifications, unreadCount } = useSelector((s) => s.notification);

  const [menuOpen, setMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [bellOpen, setBellOpen] = useState(false);

  const dropdownRef = useRef(null);
  const bellRef = useRef(null);

  // ── Close dropdowns when clicking outside ──────────────────────────────────
  useEffect(() => {
    const handler = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
      if (bellRef.current && !bellRef.current.contains(e.target)) {
        setBellOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // ── Poll notifications every 30s ───────────────────────────────────────────
  useEffect(() => {
    if (!isAuthenticated) return;
    dispatch(fetchNotifications());
    const id = setInterval(() => dispatch(fetchNotifications()), 30000);
    return () => clearInterval(id);
  }, [isAuthenticated, dispatch]);

  const handleLogout = async () => {
    await dispatch(logout());
    dispatch(clearNotifications());
    toast.success('Logged out successfully');
    navigate('/');
    setDropdownOpen(false);
  };

  const handleNotificationClick = (n) => {
    if (!n.isRead) dispatch(markAsRead(n._id));
    setBellOpen(false);
    navigate('/blog/' + n.blog?._id);
  };

  const navLinkClass = ({ isActive }) =>
    'text-sm font-medium transition-colors ' + (isActive ? 'text-primary-600' : 'text-gray-600 hover:text-primary-600');

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-40 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">

          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">B</span>
            </div>
            <span className="text-xl font-bold text-gray-900">AI Blog</span>
          </Link>

          {/* Desktop nav links */}
          <div className="hidden md:flex items-center gap-6">
            <NavLink to="/" className={navLinkClass} end>Home</NavLink>
            {isAuthenticated && (
              <>
                <NavLink to="/create" className={navLinkClass}>Write</NavLink>
                <NavLink to="/profile" className={navLinkClass}>Dashboard</NavLink>
                {user?.role === 'admin' && (
                  <NavLink to="/admin" className={navLinkClass}>Admin</NavLink>
                )}
              </>
            )}
          </div>

          {/* Right side */}
          <div className="hidden md:flex items-center gap-2">
            {isAuthenticated ? (
              <div className="flex items-center gap-1">

                {/* ── Bell ─────────────────────────────────────────────── */}
                <div className="relative" ref={bellRef}>
                  <button
                    onClick={() => { setBellOpen(!bellOpen); setDropdownOpen(false); }}
                    className="relative p-2 rounded-lg text-gray-500 hover:text-primary-600 hover:bg-gray-100 transition-colors"
                    aria-label="Notifications"
                  >
                    <BellIcon />
                    {unreadCount > 0 && (
                      <span className="absolute -top-0.5 -right-0.5 h-[18px] min-w-[18px] px-0.5 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center leading-none">
                        {unreadCount > 9 ? '9+' : unreadCount}
                      </span>
                    )}
                  </button>

                  {bellOpen && (
                    <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-xl border border-gray-100 z-50 overflow-hidden">
                      {/* Header */}
                      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
                        <h3 className="font-semibold text-sm text-gray-900">
                          Notifications
                          {unreadCount > 0 && (
                            <span className="ml-1.5 text-xs font-semibold bg-primary-100 text-primary-700 px-1.5 py-0.5 rounded-full">
                              {unreadCount} new
                            </span>
                          )}
                        </h3>
                        {unreadCount > 0 && (
                          <button
                            onClick={() => dispatch(markAllAsRead())}
                            className="text-xs text-primary-600 hover:underline font-medium"
                          >
                            Mark all read
                          </button>
                        )}
                      </div>

                      {/* List */}
                      <div className="max-h-80 overflow-y-auto divide-y divide-gray-50">
                        {notifications.length === 0 ? (
                          <div className="py-10 text-center">
                            <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                              <BellIcon />
                            </div>
                            <p className="text-gray-400 text-sm">No notifications yet</p>
                            <p className="text-gray-300 text-xs mt-1">We'll notify you when something happens</p>
                          </div>
                        ) : (
                          notifications.map((n) => (
                            <div
                              key={n._id}
                              className={'flex items-start gap-2 px-3 py-3 transition-colors ' + (!n.isRead ? 'bg-blue-50' : 'hover:bg-gray-50')}
                            >
                              {/* Avatar + content — clickable */}
                              <div
                                onClick={() => handleNotificationClick(n)}
                                className="flex-1 flex items-start gap-2 cursor-pointer min-w-0"
                              >
                                {n.sender?.profileImage ? (
                                  <img
                                    src={n.sender.profileImage}
                                    alt={n.sender.name}
                                    className="w-8 h-8 rounded-full object-cover flex-shrink-0 mt-0.5"
                                  />
                                ) : (
                                  <div className="w-8 h-8 rounded-full bg-primary-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0 mt-0.5">
                                    {n.sender?.name?.[0]?.toUpperCase()}
                                  </div>
                                )}
                                <div className="min-w-0">
                                  <p className="text-sm text-gray-800 leading-snug">
                                    <span className="font-semibold">{n.sender?.name}</span>{' '}
                                    {n.type === 'like' ? <HeartIcon /> : <CommentIcon />}{' '}
                                    {n.message}
                                  </p>
                                  <p className="text-xs text-gray-400 mt-0.5">
                                    {formatDistanceToNow(new Date(n.createdAt), { addSuffix: true })}
                                  </p>
                                </div>
                              </div>

                              {/* Unread dot */}
                              {!n.isRead && (
                                <div className="w-2 h-2 bg-primary-500 rounded-full flex-shrink-0 mt-2" />
                              )}

                              {/* Dismiss */}
                              <button
                                onClick={() => dispatch(deleteNotification(n._id))}
                                className="text-gray-300 hover:text-red-400 flex-shrink-0 transition-colors p-0.5"
                                aria-label="Dismiss"
                              >
                                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                              </button>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* ── User dropdown ─────────────────────────────────────── */}
                <div className="relative" ref={dropdownRef}>
                  <button
                    onClick={() => { setDropdownOpen(!dropdownOpen); setBellOpen(false); }}
                    className="flex items-center gap-2 px-2 py-1 rounded-lg hover:bg-gray-100 transition-colors focus:outline-none"
                  >
                    {user?.profileImage ? (
                      <img src={user.profileImage} alt={user.name} className="w-8 h-8 rounded-full object-cover" />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-primary-600 flex items-center justify-center text-white text-sm font-semibold">
                        {user?.name?.[0]?.toUpperCase()}
                      </div>
                    )}
                    <span className="text-sm font-medium text-gray-700">{user?.name}</span>
                    <svg
                      className={'w-4 h-4 text-gray-400 transition-transform duration-200 ' + (dropdownOpen ? 'rotate-180' : '')}
                      fill="none" viewBox="0 0 24 24" stroke="currentColor"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>

                  {dropdownOpen && (
                    <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-gray-100 py-1 z-50">
                      <Link to="/profile" onClick={() => setDropdownOpen(false)} className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                        Dashboard
                      </Link>
                      <Link to="/create" onClick={() => setDropdownOpen(false)} className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                        Write a Blog
                      </Link>
                      {user?.role === 'admin' && (
                        <Link to="/admin" onClick={() => setDropdownOpen(false)} className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                          Admin Panel
                        </Link>
                      )}
                      <hr className="my-1 border-gray-100" />
                      <button
                        onClick={handleLogout}
                        className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                      >
                        Logout
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link to="/login" className="btn-secondary text-sm py-1.5">Login</Link>
                <Link to="/register" className="btn-primary text-sm py-1.5">Sign Up</Link>
              </div>
            )}
          </div>

          {/* Mobile toggle */}
          <button onClick={() => setMenuOpen(!menuOpen)} className="md:hidden p-2 rounded-md text-gray-600">
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              {menuOpen
                ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden bg-white border-t border-gray-100 px-4 py-3 space-y-1">
          <NavLink to="/" onClick={() => setMenuOpen(false)} className="block py-2 text-gray-700 hover:text-primary-600">Home</NavLink>
          {isAuthenticated ? (
            <>
              <NavLink to="/create" onClick={() => setMenuOpen(false)} className="block py-2 text-gray-700 hover:text-primary-600">Write</NavLink>
              <NavLink to="/profile" onClick={() => setMenuOpen(false)} className="block py-2 text-gray-700 hover:text-primary-600">Dashboard</NavLink>
              {user?.role === 'admin' && (
                <NavLink to="/admin" onClick={() => setMenuOpen(false)} className="block py-2 text-gray-700 hover:text-primary-600">Admin</NavLink>
              )}
              <button onClick={handleLogout} className="block w-full text-left py-2 text-red-600">Logout</button>
            </>
          ) : (
            <div className="flex gap-2 pt-2">
              <Link to="/login" onClick={() => setMenuOpen(false)} className="btn-secondary flex-1 text-center text-sm">Login</Link>
              <Link to="/register" onClick={() => setMenuOpen(false)} className="btn-primary flex-1 text-center text-sm">Sign Up</Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
