import React from 'react';
import { RotateCcw, BookOpenCheck, CalendarClock, Library } from 'lucide-react';
import BookCover from './BookCover';

function formatDate(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export default function StudentBorrowedView({
  user,
  borrowedItems,
  onReturnBook,
  onBrowseCatalog,
}) {
  const totalCopiesHeld = borrowedItems.reduce(
    (sum, item) => sum + Number(item.borrowRecord.quantity || 0),
    0
  );

  const initials = (user?.name || 'S')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div>
      <section className="student-banner">
        <div className="student-banner-info">
          <div className="student-banner-avatar">{initials}</div>
          <div>
            <h2>{user.name}&rsquo;s Student Shelf</h2>
            <div className="student-banner-meta">
              <span className="mono">{user.id}</span>
              <span>·</span>
              <span>{user.email}</span>
              {user.department && (
                <>
                  <span>·</span>
                  <span>{user.department}</span>
                </>
              )}
              {user.year && (
                <>
                  <span>·</span>
                  <span>{user.year}</span>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="student-banner-stats">
          <div className="banner-stat">
            <strong>{borrowedItems.length}</strong>
            <span>Distinct Titles</span>
          </div>
          <div className="banner-stat">
            <strong>{totalCopiesHeld}</strong>
            <span>Total Copies Borrowed</span>
          </div>
        </div>
      </section>

      {borrowedItems.length === 0 ? (
        <div className="empty-state">
          <BookOpenCheck size={38} style={{ color: 'var(--accent-primary)' }} />
          <h3>No borrowed books right now</h3>
          <p>
            Add books to your cart from the catalog and confirm checkout to see them tracked here.
          </p>
          <button type="button" className="btn btn-primary" onClick={onBrowseCatalog}>
            <Library size={16} />
            Explore Book Catalog
          </button>
        </div>
      ) : (
        <div className="borrowed-list">
          {borrowedItems.map(({ book, borrowRecord }) => {
            const qty = Number(borrowRecord.quantity || 1);
            return (
              <div className="borrowed-row" key={book.id}>
                <div className="borrowed-book-info">
                  <BookCover book={book} size="mini" />
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span className="id-badge">{book.id}</span>
                      <span style={{ fontSize: '0.76rem', color: 'var(--ink-muted)' }}>
                        {book.category}
                      </span>
                    </div>
                    <h3>{book.title}</h3>
                    <p>
                      by {book.author} · {book.shelfLocation || 'Main Stacks'}
                    </p>
                  </div>
                </div>

                <div className="borrowed-meta-pills">
                  <span className="qty-pill">
                    Borrowed Qty: {qty}
                  </span>
                  <span className="date-chip" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <CalendarClock size={14} />
                    Issued {formatDate(borrowRecord.borrowedAt)} · Due {formatDate(borrowRecord.dueDate)}
                  </span>
                </div>

                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => onReturnBook(book.id, 1)}
                  >
                    <RotateCcw size={14} />
                    Return 1 Copy
                  </button>
                  {qty > 1 && (
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => onReturnBook(book.id, qty)}
                    >
                      Return All ({qty})
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
