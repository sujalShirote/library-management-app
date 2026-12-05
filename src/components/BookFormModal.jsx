import React, { useState } from 'react';
import { X, Trash2, AlertCircle } from 'lucide-react';
import { COVER_THEMES } from './BookCover';

const CATEGORIES = [
  'Computer Science',
  'Mathematics',
  'Physics',
  'Engineering',
  'Design & UX',
  'Literature',
  'General Reference',
];

export default function BookFormModal({
  mode, // 'add' | 'edit'
  initialBook,
  previewId,
  onClose,
  onSave,
  onDelete,
}) {
  const isEdit = mode === 'edit' && initialBook;
  const borrowedCount = isEdit
    ? (initialBook.borrowers || []).reduce((sum, b) => sum + Number(b.quantity || 0), 0)
    : 0;

  const [title, setTitle] = useState(initialBook?.title || '');
  const [author, setAuthor] = useState(initialBook?.author || '');
  const [category, setCategory] = useState(initialBook?.category || CATEGORIES[0]);
  const [quantity, setQuantity] = useState(
    initialBook?.quantity !== undefined ? String(initialBook.quantity) : '3'
  );
  const [isbn, setIsbn] = useState(initialBook?.isbn || '');
  const [publishedYear, setPublishedYear] = useState(
    initialBook?.publishedYear ? String(initialBook.publishedYear) : '2024'
  );
  const [shelfLocation, setShelfLocation] = useState(
    initialBook?.shelfLocation || 'Wing A · Bay 01'
  );
  const [coverTheme, setCoverTheme] = useState(initialBook?.coverTheme || 'emerald');
  const [description, setDescription] = useState(initialBook?.description || '');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState('');

  function handleSubmit(e) {
    e.preventDefault();
    setError('');

    const parsedQty = Number(quantity);
    const parsedYear = Number(publishedYear) || new Date().getFullYear();

    if (!title.trim() || !author.trim()) {
      setError('Title and Author are required.');
      return;
    }
    if (!Number.isInteger(parsedQty) || parsedQty < 0) {
      setError('Available quantity must be a whole number (0 or greater).');
      return;
    }

    const totalQuantity = Math.max(
      parsedQty + borrowedCount,
      isEdit ? Number(initialBook.totalQuantity || 0) : parsedQty
    );

    onSave({
      id: isEdit ? initialBook.id : previewId,
      title: title.trim(),
      author: author.trim(),
      category,
      quantity: parsedQty,
      totalQuantity: parsedQty + borrowedCount,
      isbn: isbn.trim() || 'Pending ISBN',
      publishedYear: parsedYear,
      shelfLocation: shelfLocation.trim() || 'General Stacks',
      coverTheme,
      description: description.trim(),
      borrowers: isEdit ? initialBook.borrowers || [] : [],
      _prevTotalHint: totalQuantity,
    });
  }

  return (
    <div className="backdrop" onClick={onClose}>
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="book-form-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div>
            <span className="id-badge" style={{ marginBottom: 6, display: 'inline-block' }}>
              {isEdit ? `Editing ${initialBook.id}` : `Auto-Assigned ID: ${previewId}`}
            </span>
            <h2 id="book-form-title">{isEdit ? 'Edit Book Details' : 'Add New Book'}</h2>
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

        {error && (
          <div className="alert alert-error" style={{ marginBottom: 16 }}>
            <AlertCircle size={16} style={{ flexShrink: 0, marginTop: 2 }} />
            <span>{error}</span>
          </div>
        )}

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="book-title">Book Title</label>
            <input
              id="book-title"
              type="text"
              className="input"
              placeholder="e.g. Operating System Concepts"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div className="form-grid-2">
            <div className="field">
              <label htmlFor="book-author">Author</label>
              <input
                id="book-author"
                type="text"
                className="input"
                placeholder="e.g. Abraham Silberschatz"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor="book-category">Category</label>
              <select
                id="book-category"
                className="select"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-grid-2">
            <div className="field">
              <label htmlFor="book-qty">
                Available Quantity{' '}
                {borrowedCount > 0 && (
                  <span style={{ color: 'var(--ink-muted)', fontWeight: 500 }}>
                    ({borrowedCount} currently borrowed)
                  </span>
                )}
              </label>
              <input
                id="book-qty"
                type="number"
                min="0"
                step="1"
                className="input"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor="book-year">Published Year</label>
              <input
                id="book-year"
                type="number"
                min="1800"
                max="2030"
                className="input"
                value={publishedYear}
                onChange={(e) => setPublishedYear(e.target.value)}
              />
            </div>
          </div>

          <div className="form-grid-2">
            <div className="field">
              <label htmlFor="book-isbn">ISBN</label>
              <input
                id="book-isbn"
                type="text"
                className="input"
                placeholder="978-0134685991"
                value={isbn}
                onChange={(e) => setIsbn(e.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor="book-shelf">Shelf Location</label>
              <input
                id="book-shelf"
                type="text"
                className="input"
                placeholder="Wing A · Bay 04"
                value={shelfLocation}
                onChange={(e) => setShelfLocation(e.target.value)}
              />
            </div>
          </div>

          <div className="field">
            <label>Book Cover Color</label>
            <div className="theme-swatches">
              {COVER_THEMES.map((theme) => (
                <button
                  key={theme.id}
                  type="button"
                  title={theme.label}
                  className={`theme-swatch ${coverTheme === theme.id ? 'selected' : ''}`}
                  style={{ background: theme.hex }}
                  onClick={() => setCoverTheme(theme.id)}
                  aria-label={theme.label}
                />
              ))}
            </div>
          </div>

          <div className="field">
            <label htmlFor="book-desc">Synopsis / Notes</label>
            <textarea
              id="book-desc"
              rows={3}
              className="textarea"
              placeholder="Brief overview of topics covered in this book..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
              marginTop: 8,
              flexWrap: 'wrap',
            }}
          >
            {isEdit ? (
              confirmDelete ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <button
                    type="button"
                    className="btn btn-danger-ghost btn-sm"
                    onClick={() => onDelete(initialBook.id)}
                  >
                    Confirm Delete
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => setConfirmDelete(false)}
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  className="btn btn-danger-ghost btn-sm"
                  disabled={borrowedCount > 0}
                  title={
                    borrowedCount > 0
                      ? 'Cannot delete while copies are borrowed'
                      : 'Remove book from catalog'
                  }
                  onClick={() => setConfirmDelete(true)}
                >
                  <Trash2 size={14} />
                  {borrowedCount > 0 ? 'Loans Active' : 'Delete Book'}
                </button>
              )
            ) : (
              <span style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
                Persists to <code className="mono">mock_storage/books.json</code>
              </span>
            )}

            <div style={{ display: 'flex', gap: 10, marginLeft: 'auto' }}>
              <button type="button" className="btn btn-secondary" onClick={onClose}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                {isEdit ? 'Save Changes' : 'Add to Library'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
