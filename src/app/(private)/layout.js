'use client';

import { useAuth } from '@/contexts/AuthContext';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

/**
 * Private Layout - For authenticated routes
 */
export default function PrivateLayout({ children }) {
  const { user, signOut, isLoading } = useAuth();
  const pathname = usePathname();

  if (isLoading) {
    return (
      <div className="private-layout loading">
        <div className="loading-spinner"></div>
      </div>
    );
  }

  return (
    <div className="private-layout">
      <nav className="private-nav">
        <div className="nav-brand">
          <span className="brand-icon">📞</span>
          <span className="brand-text">Web2Mobile</span>
        </div>
        
        <div className="nav-links">
          <Link 
            href="/dashboard" 
            className={`nav-link ${pathname === '/dashboard' ? 'active' : ''}`}
          >
            Dashboard
          </Link>
          <Link 
            href="/caller" 
            className={`nav-link ${pathname === '/caller' ? 'active' : ''}`}
          >
            Make Call
          </Link>
        </div>

        <div className="nav-user">
          <span className="user-name">{user?.name || user?.email}</span>
          <button onClick={signOut} className="logout-btn">
            Logout
          </button>
        </div>
      </nav>

      <main className="private-content">
        {children}
      </main>
    </div>
  );
}

