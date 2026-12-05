import React, { useEffect, useMemo, useState } from 'react';
import {
  Search,
  X,
  BookOpen,
  Layers,
  BookMarked,
  Users,
  SlidersHorizontal,
  CheckCircle2,
  Plus,
} from 'lucide-react';
import AuthPage from './components/AuthPage';
import Navbar from './components/Navbar';
import BookCard from './components/BookCard';
import BookFormModal from './components/BookFormModal';
import BookDetailModal from './components/BookDetailModal';
import CartDrawer from './components/CartDrawer';
import StudentBorrowedView from './components/StudentBorrowedView';
import StorageInspectorView from './components/StorageInspectorView';
import { searchBooks } from './utils/fuzzySearch';
import {
  loadUsers,
  saveUsers,
  loadBooks,
  saveBooks,
  loadSessionUser,
  saveSessionUser,
  loadCart,
  saveCart,
  generateUniqueBookId,
  generateUniqueUserId,
  getStorageBackend,
} from './utils/mockStorage';

export default function App() {
  const [users, setUsers] = useState([]);
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [storageMode, setStorageMode] = useState('checking');

  const [currentUser, setCurrentUser] = useState(() => loadSessionUser());
  const [activeTab, setActiveTab] = useState('catalog'); // 'catalog' | 'borrowed' | 'storage'

  // Search & Filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [maxEditDistance, setMaxEditDistance] = useState(2);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [onlyAvailable, setOnlyAvailable] = useState(false);

  // Cart & Modals
  const [cart, setCart] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [formModal, setFormModal] = useState(null); // { mode: 'add' | 'edit', book?: object }
  const [inspectBookId, setInspectBookId] = useState(null);
  const [toast, setToast] = useState(null);

  function showToast(message) {
    setToast(message);
  }

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 3400);
    return () => clearTimeout(timer);
  }, [toast]);

  async function refreshAllData() {
    const [loadedUsers, loadedBooks] = await Promise.all([loadUsers(), loadBooks()]);
    setUsers(loadedUsers);
    setBooks(loadedBooks);
    setStorageMode(getStorageBackend());
    setLoading(false);
  }

  useEffect(() => {
    refreshAllData();
  }, []);

  useEffect(() => {
    if (currentUser?.id) {
      setCart(loadCart(currentUser.id));
    } else {
      setCart([]);
    }
  }, [currentUser?.id]);

  function updateCart(nextCart) {
    setCart(nextCart);
    if (currentUser?.id) {
      saveCart(currentUser.id, nextCart);
    }
  }

  // Auth handlers
  async function handleSignIn(email, password) {
    const latestUsers = await loadUsers();
    setUsers(latestUsers);
    setStorageMode(getStorageBackend());

    const found = latestUsers.find(
      (u) => String(u.email).toLowerCase() === email.toLowerCase() && u.password === password
    );

    if (!found) {
      return {
        ok: false,
        error: 'Invalid email or password. Try demo credentials sujal123@wit.com / 12345.',
      };
    }

    const sessionUser = {
      id: found.id,
      name: found.name,
      email: found.email,
      department: found.department,
      year: found.year,
    };
    setCurrentUser(sessionUser);
    saveSessionUser(sessionUser);
    setActiveTab('catalog');
    showToast(`Signed in as ${found.name}`);
    return { ok: true };
  }

  async function handleSignUp({ name, email, password, department, year }) {
    const latestUsers = await loadUsers();
    const exists = latestUsers.some(
      (u) => String(u.email).toLowerCase() === email.toLowerCase()
    );
    if (exists) {
      return { ok: false, error: 'An account with this email already exists. Please sign in.' };
    }

    const newUser = {
      id: generateUniqueUserId(latestUsers),
      name,
      email,
      password,
      department,
      year,
      createdAt: new Date().toISOString(),
    };

    const nextUsers = [...latestUsers, newUser];
    await saveUsers(nextUsers);
    setUsers(nextUsers);
    setStorageMode(getStorageBackend());

    const sessionUser = {
      id: newUser.id,
      name: newUser.name,
      email: newUser.email,
      department: newUser.department,
      year: newUser.year,
    };
    setCurrentUser(sessionUser);
    saveSessionUser(sessionUser);
    setActiveTab('catalog');
    showToast(`Account created for ${newUser.name} (${newUser.id})`);
    return { ok: true };
  }

  function handleSignOut() {
    saveSessionUser(null);
    setCurrentUser(null);
    setIsCartOpen(false);
    setSearchQuery('');
  }

  // Derived data
  const booksById = useMemo(() => {
    const map = new Map();
    for (const b of books) map.set(b.id, b);
    return map;
  }, [books]);

  const categories = useMemo(() => {
    const set = new Set(books.map((b) => b.category).filter(Boolean));
    return ['All', ...Array.from(set)];
  }, [books]);

  const cartQtyByBookId = useMemo(() => {
    const map = new Map();
    for (const item of cart) {
      map.set(item.bookId, item.quantity);
    }
    return map;
  }, [cart]);

  const totalCartItems = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const borrowedByCurrentUser = useMemo(() => {
    if (!currentUser) return [];
    const list = [];
    for (const book of books) {
      const record = (book.borrowers || []).find(
        (b) =>
          b.userId === currentUser.id ||
          String(b.userEmail).toLowerCase() === String(currentUser.email).toLowerCase()
      );
      if (record && Number(record.quantity) > 0) {
        list.push({ book, borrowRecord: record });
      }
    }
    return list;
  }, [books, currentUser]);

  const totalBorrowedCopiesByUser = useMemo(
    () =>
      borrowedByCurrentUser.reduce(
        (sum, item) => sum + Number(item.borrowRecord.quantity || 0),
        0
      ),
    [borrowedByCurrentUser]
  );

  const filteredSearchResults = useMemo(() => {
    const matches = searchBooks(books, searchQuery, maxEditDistance);
    return matches.filter(({ book }) => {
      if (selectedCategory !== 'All' && book.category !== selectedCategory) return false;
      if (onlyAvailable && Number(book.quantity || 0) <= 0) return false;
      return true;
    });
  }, [books, searchQuery, maxEditDistance, selectedCategory, onlyAvailable]);

  const inspectedBook = inspectBookId ? booksById.get(inspectBookId) || null : null;

  // Book CRUD
  async function handleSaveBook(bookData) {
    const isEdit = formModal?.mode === 'edit';
    const { _prevTotalHint, ...cleanBook } = bookData;

    let nextBooks;
    if (isEdit) {
      nextBooks = books.map((b) => (b.id === cleanBook.id ? cleanBook : b));
      showToast(`Updated "${cleanBook.title}"`);
    } else {
      const assignedId = generateUniqueBookId(books);
      nextBooks = [{ ...cleanBook, id: assignedId }, ...books];
      showToast(`Added "${cleanBook.title}" (${assignedId})`);
    }

    setBooks(nextBooks);
    await saveBooks(nextBooks);
    setStorageMode(getStorageBackend());
    setFormModal(null);
  }

  async function handleDeleteBook(bookId) {
    const target = booksById.get(bookId);
    const nextBooks = books.filter((b) => b.id !== bookId);
    setBooks(nextBooks);
    await saveBooks(nextBooks);
    updateCart(cart.filter((item) => item.bookId !== bookId));
    setFormModal(null);
    showToast(`Removed "${target?.title || bookId}" from catalog`);
  }

  // Cart & Checkout
  function handleAddToCart(book) {
    const available = Number(book.quantity || 0);
    const existing = cart.find((item) => item.bookId === book.id);
    const currentQty = existing ? existing.quantity : 0;

    if (currentQty >= available) {
      showToast(`No additional copies of "${book.title}" available`);
      return;
    }

    if (existing) {
      updateCart(
        cart.map((item) =>
          item.bookId === book.id ? { ...item, quantity: item.quantity + 1 } : item
        )
      );
    } else {
      updateCart([...cart, { bookId: book.id, quantity: 1 }]);
    }
    showToast(`Added "${book.title}" to cart`);
  }

  function handleUpdateCartQty(bookId, nextQty) {
    const book = booksById.get(bookId);
    const maxQty = Number(book?.quantity || 0);
    if (nextQty <= 0) {
      updateCart(cart.filter((item) => item.bookId !== bookId));
      return;
    }
    const clamped = Math.min(nextQty, maxQty);
    updateCart(
      cart.map((item) => (item.bookId === bookId ? { ...item, quantity: clamped } : item))
    );
  }

  function handleRemoveCartItem(bookId) {
    updateCart(cart.filter((item) => item.bookId !== bookId));
  }

  async function handleCheckout() {
    if (!currentUser || cart.length === 0) return;

    const now = new Date();
    const due = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000);
    const cartMap = new Map(cart.map((item) => [item.bookId, item.quantity]));

    let checkedOutCopies = 0;

    const nextBooks = books.map((book) => {
      const requestedQty = cartMap.get(book.id);
      if (!requestedQty) return book;

      const available = Number(book.quantity || 0);
      const checkoutQty = Math.min(requestedQty, available);
      if (checkoutQty <= 0) return book;

      checkedOutCopies += checkoutQty;
      const existingBorrowers = book.borrowers || [];
      const existingIdx = existingBorrowers.findIndex(
        (b) => b.userId === currentUser.id
      );

      let updatedBorrowers;
      if (existingIdx >= 0) {
        updatedBorrowers = existingBorrowers.map((entry, idx) =>
          idx === existingIdx
            ? {
                ...entry,
                quantity: Number(entry.quantity || 0) + checkoutQty,
                borrowedAt: now.toISOString(),
                dueDate: due.toISOString(),
              }
            : entry
        );
      } else {
        updatedBorrowers = [
          ...existingBorrowers,
          {
            userId: currentUser.id,
            userName: currentUser.name,
            userEmail: currentUser.email,
            quantity: checkoutQty,
            borrowedAt: now.toISOString(),
            dueDate: due.toISOString(),
          },
        ];
      }

      return {
        ...book,
        quantity: available - checkoutQty,
        borrowers: updatedBorrowers,
      };
    });

    setBooks(nextBooks);
    await saveBooks(nextBooks);
    setStorageMode(getStorageBackend());
    updateCart([]);
    setIsCartOpen(false);
    setActiveTab('borrowed');
    showToast(
      `Checked out ${checkedOutCopies} ${checkedOutCopies === 1 ? 'book' : 'books'}! Library inventory updated.`
    );
  }

  async function handleReturnBook(bookId, returnQty = 1) {
    if (!currentUser) return;

    const nextBooks = books.map((book) => {
      if (book.id !== bookId) return book;

      const borrowers = book.borrowers || [];
      let actualReturned = 0;

      const updatedBorrowers = borrowers
        .map((entry) => {
          if (entry.userId !== currentUser.id) return entry;
          const held = Number(entry.quantity || 0);
          actualReturned = Math.min(returnQty, held);
          const remaining = held - actualReturned;
          if (remaining <= 0) return null;
          return { ...entry, quantity: remaining };
        })
        .filter(Boolean);

      return {
        ...book,
        quantity: Number(book.quantity || 0) + actualReturned,
        borrowers: updatedBorrowers,
      };
    });

    setBooks(nextBooks);
    await saveBooks(nextBooks);
    setStorageMode(getStorageBackend());
    const target = booksById.get(bookId);
    showToast(`Returned ${returnQty} ${returnQty === 1 ? 'copy' : 'copies'} of "${target?.title || bookId}"`);
  }

  if (loading) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'grid',
          placeItems: 'center',
          fontFamily: 'var(--font-display)',
          fontSize: '1.6rem',
        }}
      >
        Loading campus library records...
      </div>
    );
  }

  if (!currentUser) {
    return (
      <AuthPage
        books={books}
        usersCount={users.length}
        onSignIn={handleSignIn}
        onSignUp={handleSignUp}
      />
    );
  }

  const totalAvailableCopies = books.reduce((sum, b) => sum + Number(b.quantity || 0), 0);
  const totalCheckedOutLibraryWide = books.reduce(
    (sum, b) =>
      sum + (b.borrowers || []).reduce((acc, entry) => acc + Number(entry.quantity || 0), 0),
    0
  );

  return (
    <div className="app-shell">
      <Navbar
        user={currentUser}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        borrowedCount={totalBorrowedCopiesByUser}
        cartCount={totalCartItems}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenAddBook={() => setFormModal({ mode: 'add' })}
        onSignOut={handleSignOut}
      />

      <main className="main-container">
        <div className="page-hero">
          <div>
            <h1>
              {activeTab === 'catalog'
                ? 'Library Catalog'
                : activeTab === 'borrowed'
                  ? 'Student Borrowed Shelf'
                  : 'Mock JSON Storage Inspector'}
            </h1>
            <p>
              {activeTab === 'catalog'
                ? 'Search books with configurable fuzzy edit distance, manage details, and check out to your account.'
                : activeTab === 'borrowed'
                  ? 'Track every book checked out under your student account and return copies anytime.'
                  : 'Inspect the live JSON files backing users, book inventory, and active borrowers.'}
            </p>
          </div>

          <div className="storage-pill">
            <span className="status-dot" />
            <span>
              {storageMode === 'mock_storage_json'
                ? 'Synced with mock_storage/*.json'
                : 'Synced with browser mock storage'}
            </span>
          </div>
        </div>

        <section className="kpi-grid" aria-label="Library overview metrics">
          <div className="kpi-card">
            <div className="kpi-icon green">
              <BookOpen size={20} />
            </div>
            <div>
              <span>Catalog Titles</span>
              <strong>{books.length}</strong>
            </div>
          </div>
          <div className="kpi-card">
            <div className="kpi-icon slate">
              <Layers size={20} />
            </div>
            <div>
              <span>Available Copies</span>
              <strong>{totalAvailableCopies}</strong>
            </div>
          </div>
          <div className="kpi-card">
            <div className="kpi-icon warm">
              <BookMarked size={20} />
            </div>
            <div>
              <span>Borrowed by You</span>
              <strong>{totalBorrowedCopiesByUser}</strong>
            </div>
          </div>
          <div className="kpi-card">
            <div className="kpi-icon gold">
              <Users size={20} />
            </div>
            <div>
              <span>Checked Out Campus-Wide</span>
              <strong>{totalCheckedOutLibraryWide}</strong>
            </div>
          </div>
        </section>

        {activeTab === 'catalog' && (
          <>
            <section className="search-panel" aria-label="Search and filter catalog">
              <div className="search-top-row">
                <div className="search-input-wrap">
                  <Search size={18} className="search-input-icon" />
                  <input
                    type="text"
                    className="search-input"
                    placeholder="Search by title, author, category, ID, or try typos like 'Algortihms' or 'Feynman'..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    aria-label="Search books"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      className="search-clear-btn"
                      onClick={() => setSearchQuery('')}
                      aria-label="Clear search"
                    >
                      <X size={16} />
                    </button>
                  )}
                </div>

                <div className="distance-control">
                  <SlidersHorizontal size={16} style={{ color: 'var(--accent-primary)' }} />
                  <div className="distance-label">
                    <strong>Edit Distance</strong>
                    <span>
                      {maxEditDistance === 0
                        ? 'Exact only'
                        : `Up to ${maxEditDistance} ${maxEditDistance === 1 ? 'typo' : 'typos'}`}
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="5"
                    step="1"
                    className="distance-slider"
                    value={maxEditDistance}
                    onChange={(e) => setMaxEditDistance(Number(e.target.value))}
                    aria-label="Configurable max edit distance"
                  />
                  <span className="distance-badge">d ≤ {maxEditDistance}</span>
                </div>
              </div>

              <div className="filter-row">
                <div className="category-pills">
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      className={`cat-pill ${selectedCategory === cat ? 'active' : ''}`}
                      onClick={() => setSelectedCategory(cat)}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                <label className="availability-toggle">
                  <input
                    type="checkbox"
                    checked={onlyAvailable}
                    onChange={(e) => setOnlyAvailable(e.target.checked)}
                  />
                  Available copies only
                </label>
              </div>
            </section>

            {filteredSearchResults.length === 0 ? (
              <div className="empty-state">
                <h3>No matching books found</h3>
                <p>
                  Try increasing the configurable <strong>Edit Distance</strong> slider above (currently{' '}
                  <code className="mono">d ≤ {maxEditDistance}</code>), clearing filters, or adding a new book.
                </p>
                <div style={{ display: 'flex', justifyContent: 'center', gap: 10, flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedCategory('All');
                      setOnlyAvailable(false);
                    }}
                  >
                    Reset Filters
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => setFormModal({ mode: 'add' })}
                  >
                    <Plus size={16} />
                    Add New Book
                  </button>
                </div>
              </div>
            ) : (
              <section className="books-grid" aria-label="Book catalog">
                {filteredSearchResults.map(({ book, match }) => (
                  <BookCard
                    key={book.id}
                    book={book}
                    matchInfo={match}
                    hasSearchQuery={Boolean(searchQuery.trim())}
                    cartQty={cartQtyByBookId.get(book.id) || 0}
                    onAddToCart={handleAddToCart}
                    onEdit={(b) => setFormModal({ mode: 'edit', book: b })}
                    onInspect={(b) => setInspectBookId(b.id)}
                  />
                ))}
              </section>
            )}
          </>
        )}

        {activeTab === 'borrowed' && (
          <StudentBorrowedView
            user={currentUser}
            borrowedItems={borrowedByCurrentUser}
            onReturnBook={handleReturnBook}
            onBrowseCatalog={() => setActiveTab('catalog')}
          />
        )}

        {activeTab === 'storage' && (
          <StorageInspectorView
            books={books}
            users={users}
            storageBackend={storageMode}
            onRefresh={refreshAllData}
          />
        )}
      </main>

      <CartDrawer
        isOpen={isCartOpen}
        cartItems={cart}
        booksById={booksById}
        onClose={() => setIsCartOpen(false)}
        onUpdateQty={handleUpdateCartQty}
        onRemoveItem={handleRemoveCartItem}
        onClearCart={() => updateCart([])}
        onCheckout={handleCheckout}
      />

      {formModal && (
        <BookFormModal
          mode={formModal.mode}
          initialBook={formModal.book}
          previewId={generateUniqueBookId(books)}
          onClose={() => setFormModal(null)}
          onSave={handleSaveBook}
          onDelete={handleDeleteBook}
        />
      )}

      {inspectedBook && (
        <BookDetailModal
          book={inspectedBook}
          cartQty={cartQtyByBookId.get(inspectedBook.id) || 0}
          onClose={() => setInspectBookId(null)}
          onAddToCart={handleAddToCart}
          onEdit={(b) => setFormModal({ mode: 'edit', book: b })}
        />
      )}

      {toast && (
        <div className="toast" role="status" aria-live="polite">
          <CheckCircle2 size={17} style={{ color: '#4ade80', flexShrink: 0 }} />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
