import React from 'react';
import { X, ShoppingBag, Pencil, MapPin, Calendar, Hash } from 'lucide-react';
import BookCover from './BookCover';

function formatDate(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export default function BookDetailModal({
  book,
  cartQty,
  onClose,
  onAddToCart,
  onEdit,
}) {
  if (!book) return null;

  const available = Number(book.quantity || 0);
  const total = Math.max(Number(book.totalQuantity ?? available), available);
  const borrowers = book.borrowers || [];
  const canAddMore = available > cartQty;

  return (
    <div className="backdrop" onClick={onClose}>
      <div
        className="modal modal-wide"
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span className="id-badge">{book.id}</span>
            <span className="id-badge">{book.category}</span>
          </div>
          <button
            type="button"
            className="modal-close"
            onClick={onClose}
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap', marginBottom: 24 }}>
          <BookCover book={book} size="large" />

          <div style={{ flex: 1, minWidth: 240 }}>
            <h2
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: '2.1rem',
                fontWeight: 400,
                lineHeight: 1.08,
                margin: '0 0 6px',
              }}
            >
              {book.title}
            </h2>
            <p style={{ margin: '0 0 14px', color: 'var(--ink-secondary)', fontSize: '0.95rem' }}>
              by <strong>{book.author}</strong>
            </p>

            <p style={{ margin: '0 0 18px', fontSize: '0.9rem', color: 'var(--ink-secondary)' }}>
              {book.description || 'No description available.'}
            </p>

            <div
              style={{
                display: 'flex',
                gap: 12,
                flexWrap: 'wrap',
                fontSize: '0.8rem',
                color: 'var(--ink-secondary)',
                marginBottom: 18,
              }}
            >
              <span className="date-chip" style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <MapPin size={13} /> {book.shelfLocation || 'Main Stacks'}
              </span>
              <span className="date-chip" style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <Calendar size={13} /> Published {book.publishedYear || '—'}
              </span>
              <span className="date-chip mono" style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <Hash size={13} /> {book.isbn || 'N/A'}
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-primary"
                disabled={!canAddMore}
                onClick={() => onAddToCart(book)}
              >
                <ShoppingBag size={16} />
                {available === 0
                  ? 'Out of Stock'
                  : !canAddMore
                    ? `Max in Cart (${cartQty})`
                    : `Add to Cart (${available} available)`}
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  onClose();
                  onEdit(book);
                }}
              >
                <Pencil size={15} />
                Edit Details
              </button>
            </div>
          </div>
        </div>

        <div
          style={{
            borderTop: '1px solid var(--border-hairline)',
            paddingTop: 18,
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 10,
            }}
          >
            <h3 style={{ margin: 0, fontSize: '0.95rem' }}>
              Active Borrowers ({borrowers.length})
            </h3>
            <span style={{ fontSize: '0.8rem', color: 'var(--ink-secondary)' }}>
              Library Inventory: <strong>{available}</strong> available / <strong>{total}</strong> total
            </span>
          </div>

          {borrowers.length === 0 ? (
            <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--ink-muted)' }}>
              All copies are currently on the shelf.
            </p>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table className="borrower-table">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Email</th>
                    <th>Qty</th>
                    <th>Borrowed</th>
                    <th>Due Date</th>
                  </tr>
                </thead>
                <tbody>
                  {borrowers.map((entry) => (
                    <tr key={`${entry.userId}-${entry.borrowedAt}`}>
                      <td>
                        <strong>{entry.userName}</strong>{' '}
                        <span className="id-badge">{entry.userId}</span>
                      </td>
                      <td>{entry.userEmail}</td>
                      <td>
                        <strong>{entry.quantity}</strong>
                      </td>
                      <td>{formatDate(entry.borrowedAt)}</td>
                      <td>{formatDate(entry.dueDate)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
