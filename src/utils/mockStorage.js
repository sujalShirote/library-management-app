import seedUsers from '../../mock_storage/user_creds.json';
import seedBooks from '../../mock_storage/books.json';

const LOCAL_KEYS = {
  users: 'athenaeum_mock_users_v1',
  books: 'athenaeum_mock_books_v1',
  session: 'athenaeum_session_user_v1',
  cart: 'athenaeum_cart_v1',
};

let storageBackend = 'checking';

export function getStorageBackend() {
  return storageBackend;
}

async function readCollection(collection, fallbackData) {
  const localKey = LOCAL_KEYS[collection];
  try {
    const response = await fetch(`/api/mock-storage/${collection}`, {
      headers: { Accept: 'application/json' },
    });
    if (response.ok) {
      const data = await response.json();
      storageBackend = 'mock_storage_json';
      localStorage.setItem(localKey, JSON.stringify(data));
      return data;
    }
  } catch {
    // Static preview without Vite middleware falls back to localStorage below.
  }

  storageBackend = 'local_browser_cache';
  const cached = localStorage.getItem(localKey);
  if (cached) {
    try {
      return JSON.parse(cached);
    } catch {
      // Fall through to bundled seed
    }
  }
  const cloned = structuredClone(fallbackData);
  localStorage.setItem(localKey, JSON.stringify(cloned));
  return cloned;
}

async function writeCollection(collection, data) {
  const localKey = LOCAL_KEYS[collection];
  localStorage.setItem(localKey, JSON.stringify(data));

  try {
    const response = await fetch(`/api/mock-storage/${collection}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (response.ok) {
      storageBackend = 'mock_storage_json';
      return { ok: true, mode: 'mock_storage_json' };
    }
  } catch {
    // Fallback to localStorage-only mode
  }

  storageBackend = 'local_browser_cache';
  return { ok: true, mode: 'local_browser_cache' };
}

export function loadUsers() {
  return readCollection('users', seedUsers);
}

export function saveUsers(users) {
  return writeCollection('users', users);
}

export function loadBooks() {
  return readCollection('books', seedBooks);
}

export function saveBooks(books) {
  return writeCollection('books', books);
}

export function loadSessionUser() {
  try {
    const raw = localStorage.getItem(LOCAL_KEYS.session);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveSessionUser(user) {
  if (!user) {
    localStorage.removeItem(LOCAL_KEYS.session);
    return;
  }
  localStorage.setItem(LOCAL_KEYS.session, JSON.stringify(user));
}

export function loadCart(userId) {
  if (!userId) return [];
  try {
    const raw = localStorage.getItem(`${LOCAL_KEYS.cart}_${userId}`);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveCart(userId, items) {
  if (!userId) return;
  localStorage.setItem(`${LOCAL_KEYS.cart}_${userId}`, JSON.stringify(items));
}

/**
 * Generates a collision-free unique book ID (e.g. BK-1010).
 */
export function generateUniqueBookId(existingBooks) {
  const used = new Set(existingBooks.map((b) => String(b.id).toUpperCase()));
  let maxNum = 1000;
  for (const book of existingBooks) {
    const match = /^BK-(\d+)$/i.exec(String(book.id || ''));
    if (match) {
      maxNum = Math.max(maxNum, Number(match[1]));
    }
  }
  let next = maxNum + 1;
  while (used.has(`BK-${next}`)) {
    next += 1;
  }
  return `BK-${next}`;
}

/**
 * Generates a collision-free unique student ID (e.g. STU-1004).
 */
export function generateUniqueUserId(existingUsers) {
  const used = new Set(existingUsers.map((u) => String(u.id).toUpperCase()));
  let maxNum = 1000;
  for (const user of existingUsers) {
    const match = /^STU-(\d+)$/i.exec(String(user.id || ''));
    if (match) {
      maxNum = Math.max(maxNum, Number(match[1]));
    }
  }
  let next = maxNum + 1;
  while (used.has(`STU-${next}`)) {
    next += 1;
  }
  return `STU-${next}`;
}
