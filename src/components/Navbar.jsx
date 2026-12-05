import React from 'react';
import {
  BookOpen,
  Library,
  BookMarked,
  Database,
  Plus,
  ShoppingBag,
  LogOut,
} from 'lucide-react';

export default function Navbar({
  user,
  activeTab,
  onTabChange,
  borrowedCount,
  cartCount,
  onOpenCart,
  onOpenAddBook,
  onSignOut,
}) {
  const initials = (user?.name || 'S')
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <div className="nav-brand">
          <div className="nav-logo">
            <BookOpen size={20} />
          </div>
          <div className="nav-brand-text">
            <strong>Athenaeum</strong>
            <span>WIT Student Library</span>
          </div>
        </div>

        <nav className="nav-links" aria-label="Primary navigation">
          <button
            type="button"
            className={`nav-pill ${activeTab === 'catalog' ? 'active' : ''}`}
            onClick={() => onTabChange('catalog')}
          >
            <Library size={15} />
            Catalog
          </button>
          <button
            type="button"
            className={`nav-pill ${activeTab === 'borrowed' ? 'active' : ''}`}
            onClick={() => onTabChange('borrowed')}
          >
            <BookMarked size={15} />
            My Borrowed
            <span className="nav-pill-count">{borrowedCount}</span>
          </button>
          <button
            type="button"
            className={`nav-pill ${activeTab === 'storage' ? 'active' : ''}`}
            onClick={() => onTabChange('storage')}
          >
            <Database size={15} />
            Mock JSON DB
          </button>
        </nav>

        <div className="nav-actions">
          <button type="button" className="btn btn-secondary btn-sm" onClick={onOpenAddBook}>
            <Plus size={15} />
            Add Book
          </button>

          <button
            type="button"
            className="btn btn-primary btn-sm cart-btn"
            onClick={onOpenCart}
          >
            <ShoppingBag size={15} />
            Cart
            {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
          </button>

          <div className="user-chip">
            <div className="user-avatar">{initials}</div>
            <div className="user-chip-meta">
              <strong>{user.name}</strong>
              <span>{user.id}</span>
            </div>
          </div>

          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={onSignOut}
            title="Sign out"
            aria-label="Sign out"
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </header>
  );
}
