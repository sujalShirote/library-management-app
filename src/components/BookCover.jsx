import React from 'react';

export const COVER_THEMES = [
  { id: 'navy', label: 'Midnight Navy', hex: '#1f334d' },
  { id: 'emerald', label: 'Library Emerald', hex: '#1d513e' },
  { id: 'terracotta', label: 'Terracotta Clay', hex: '#a74628' },
  { id: 'amber', label: 'Brass Amber', hex: '#9a6c1d' },
  { id: 'plum', label: 'Velvet Plum', hex: '#523053' },
  { id: 'slate', label: 'Charcoal Slate', hex: '#36454f' },
];

export default function BookCover({ book, size = 'normal' }) {
  const themeClass = `cover-${book.coverTheme || 'emerald'}`;
  const sizeClass = size === 'large' ? 'large' : size === 'mini' ? 'mini' : '';

  return (
    <div className={`book-cover ${themeClass} ${sizeClass}`} aria-hidden="true">
      <span className="cover-category">{book.category || 'Collection'}</span>
      <span className="cover-title">{book.title}</span>
      <span className="cover-author">{book.author}</span>
    </div>
  );
}
