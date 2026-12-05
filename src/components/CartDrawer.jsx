import React from 'react';
import { X, Trash2, Minus, Plus, CheckCircle2, ShoppingBag } from 'lucide-react';
import BookCover from './BookCover';

export default function CartDrawer({
  isOpen,
  cartItems,
  booksById,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  onCheckout,
}) {
  if (!isOpen) return null;

  const totalCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="drawer-backdrop" onClick={onClose}>
      <aside
        className="drawer"
        role="dialog"
        aria-modal="true"
        aria-label="Borrowing Cart"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="drawer-header">
          <div>
            <h2>Borrowing Cart</h2>
            <span style={{ fontSize: '0.8rem', color: 'var(--ink-secondary)' }}>
              {totalCount === 0
                ? 'No books queued yet'
                : `${totalCount} ${totalCount === 1 ? 'copy' : 'copies'} ready to check out`}
            </span>
          </div>
          <button
            type="button"
            className="modal-close"
            onClick={onClose}
            aria-label="Close cart"
          >
            <X size={18} />
          </button>
        </div>

        <div className="drawer-body">
          {cartItems.length === 0 ? (
            <div className="empty-state" style={{ marginTop: 20 }}>
              <ShoppingBag size={32} style={{ color: 'var(--ink-muted)' }} />
              <h3>Your cart is empty</h3>
              <p>Browse the library catalog and add books you want to borrow.</p>
            </div>
          ) : (
            cartItems.map((item) => {
              const liveBook = booksById.get(item.bookId);
              if (!liveBook) return null;
              const maxStock = Number(liveBook.quantity || 0);

              return (
                <div className="cart-item" key={item.bookId}>
                  <BookCover book={liveBook} size="mini" />
                  <div className="cart-item-info">
                    <strong>{liveBook.title}</strong>
                    <span>{liveBook.author}</span>
                    <span className="mono" style={{ fontSize: '0.72rem', marginTop: 2 }}>
                      {liveBook.id} · {maxStock} in stock
                    </span>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6 }}>
                    <div className="stepper">
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.bookId, item.quantity - 1)}
                        aria-label="Decrease quantity"
                      >
                        <Minus size={13} />
                      </button>
                      <span>{item.quantity}</span>
                      <button
                        type="button"
                        disabled={item.quantity >= maxStock}
                        onClick={() => onUpdateQty(item.bookId, item.quantity + 1)}
                        aria-label="Increase quantity"
                      >
                        <Plus size={13} />
                      </button>
                    </div>
                    <button
                      type="button"
                      className="btn btn-ghost btn-xs"
                      onClick={() => onRemoveItem(item.bookId)}
                      style={{ color: '#b42318', padding: '2px 6px' }}
                    >
                      <Trash2 size={12} /> Remove
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="drawer-footer">
          <div className="summary-line">
            <span style={{ color: 'var(--ink-secondary)' }}>Total Books Selected</span>
            <strong>{totalCount}</strong>
          </div>
          <div className="summary-line">
            <span style={{ color: 'var(--ink-secondary)' }}>Loan Duration</span>
            <strong>14 Days</strong>
          </div>
          <p style={{ margin: 0, fontSize: '0.76rem', color: 'var(--ink-muted)' }}>
            Confirming checkout reduces library stock in{' '}
            <code className="mono">books.json</code> and adds the books to your student shelf.
          </p>

          <div style={{ display: 'flex', gap: 10 }}>
            {cartItems.length > 0 && (
              <button type="button" className="btn btn-secondary" onClick={onClearCart}>
                Clear
              </button>
            )}
            <button
              type="button"
              className="btn btn-primary"
              style={{ flex: 1 }}
              disabled={cartItems.length === 0}
              onClick={onCheckout}
            >
              <CheckCircle2 size={16} />
              Confirm Checkout
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
}
