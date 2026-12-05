import React from 'react';
import { ShoppingBag, Pencil, Info, Users, MapPin } from 'lucide-react';
import BookCover from './BookCover';

export default function BookCard({
  book,
  matchInfo,
  hasSearchQuery,
  cartQty,
  onAddToCart,
  onEdit,
  onInspect,
}) {
  const available = Number(book.quantity || 0);
  const total = Math.max(Number(book.totalQuantity ?? available), available);
  const activeBorrowersCount = (book.borrowers || []).reduce(
    (sum, b) => sum + Number(b.quantity || 0),
    0
  );
  const canAddMore = available > cartQty;

  const stockClass = available === 0 ? 'out' : available <= 1 ? 'low' : 'in';

  return (
    <article className="book-card">
      <div className="book-card-top">
        <BookCover book={book} />
        <div className="book-meta">
          <div className="book-badges">
            <span className="id-badge">{book.id}</span>
            {hasSearchQuery && matchInfo && (
              <span
                className={`match-badge ${matchInfo.distance === 0 ? 'exact' : 'fuzzy'}`}
              >
                {matchInfo.distance === 0
                  ? 'Exact match'
                  : `Fuzzy · dist ${matchInfo.distance}`}
              </span>
            )}
          </div>

          <h3 className="book-title">{book.title}</h3>
          <p className="book-author">by {book.author}</p>

          <div className="book-tags">
            <span>{book.category}</span>
            {book.shelfLocation && (
              <>
                <span>·</span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                  <MapPin size={12} /> {book.shelfLocation}
                </span>
              </>
            )}
          </div>
        </div>
      </div>

      <p className="book-desc">
        {book.description || 'No synopsis recorded for this title yet.'}
      </p>

      <div className="book-stock-row">
        <span className={`stock-pill ${stockClass}`}>
          {available === 0
            ? 'Out of stock'
            : `${available} of ${total} available`}
        </span>
        <span className="borrowers-count" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
          <Users size={13} />
          {activeBorrowersCount === 0
            ? 'No active loans'
            : `${activeBorrowersCount} checked out`}
        </span>
      </div>

      <div className="book-actions">
        <button
          type="button"
          className="btn btn-primary btn-sm"
          disabled={!canAddMore}
          onClick={() => onAddToCart(book)}
        >
          <ShoppingBag size={14} />
          {available === 0
            ? 'Unavailable'
            : !canAddMore
              ? `Max in Cart (${cartQty})`
              : cartQty > 0
                ? `Add Another (${cartQty} in cart)`
                : 'Add to Cart'}
        </button>

        <button
          type="button"
          className="btn btn-secondary btn-sm"
          style={{ flex: '0 0 auto' }}
          onClick={() => onEdit(book)}
          title="Edit book details"
        >
          <Pencil size={14} />
          Edit
        </button>

        <button
          type="button"
          className="btn btn-ghost btn-sm"
          style={{ flex: '0 0 auto', padding: '7px 9px' }}
          onClick={() => onInspect(book)}
          title="View details & borrowers"
          aria-label={`Inspect ${book.title}`}
        >
          <Info size={15} />
        </button>
      </div>
    </article>
  );
}
