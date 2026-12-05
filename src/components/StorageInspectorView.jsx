import React from 'react';
import { HardDrive, RefreshCw, ShieldCheck } from 'lucide-react';

export default function StorageInspectorView({
  books,
  users,
  storageBackend,
  onRefresh,
}) {
  const sanitizedUsers = users.map((user) => ({
    ...user,
    password: '•'.repeat(Math.max(5, String(user.password || '').length)),
  }));

  return (
    <div>
      <div
        className="search-panel"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 16,
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div className="kpi-icon green">
            <HardDrive size={20} />
          </div>
          <div>
            <strong style={{ display: 'block', fontSize: '0.96rem' }}>
              Live Local JSON Persistence (<code className="mono">mock_storage/</code>)
            </strong>
            <span style={{ fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>
              {storageBackend === 'mock_storage_json'
                ? 'Connected directly to mock_storage/books.json and mock_storage/user_creds.json via Vite dev middleware.'
                : 'Using browser localStorage fallback seeded from mock_storage JSON files.'}
            </span>
          </div>
        </div>

        <button type="button" className="btn btn-secondary btn-sm" onClick={onRefresh}>
          <RefreshCw size={14} />
          Reload from JSON
        </button>
      </div>

      <div className="json-grid">
        <section className="json-panel">
          <div className="json-panel-header">
            <strong className="mono" style={{ fontSize: '0.82rem' }}>
              mock_storage/books.json ({books.length} records)
            </strong>
            <span className="id-badge">Read &amp; Write</span>
          </div>
          <pre className="json-pre">{JSON.stringify(books, null, 2)}</pre>
        </section>

        <section className="json-panel">
          <div className="json-panel-header">
            <strong className="mono" style={{ fontSize: '0.82rem' }}>
              mock_storage/user_creds.json ({users.length} records)
            </strong>
            <span
              className="id-badge"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}
            >
              <ShieldCheck size={12} /> Passwords Masked
            </span>
          </div>
          <pre className="json-pre">{JSON.stringify(sanitizedUsers, null, 2)}</pre>
        </section>
      </div>
    </div>
  );
}
