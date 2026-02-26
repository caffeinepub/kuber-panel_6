// Local auth store using sessionStorage for email/password based auth
// (Internet Computer identity is used for backend calls)

export const ADMIN_EMAIL = 'teamofindia97@gmail.com';
export const ADMIN_PASSWORD = 'Admin@123';

export interface LocalUser {
  email: string;
  passwordHash: string;
  name: string;
}

export interface ActivationCodeEntry {
  code: string;
  email: string;
  used: boolean;
  createdAt: number;
}

export interface WithdrawalLocalRecord {
  id?: string;
  userEmail?: string;
  transactionId: string;
  amount: number;
  method: string;
  details: string;
  date: string;
  time: string;
  timestamp: number;
  status: string;
}

const USERS_KEY = 'kuber_users';
const SESSION_KEY = 'kuber_session';
const ACTIVATION_CODES_KEY = 'kuber_activation_codes_v2';
const ACTIVATED_EMAILS_KEY = 'kuber_activated_emails';
const WITHDRAWAL_RECORDS_KEY = 'kuber_withdrawal_records';

function hashPassword(password: string): string {
  let hash = 0;
  for (let i = 0; i < password.length; i++) {
    const char = password.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return hash.toString(36) + password.length.toString(36);
}

export function getStoredUsers(): LocalUser[] {
  try {
    const data = localStorage.getItem(USERS_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export function saveUser(user: LocalUser): void {
  const users = getStoredUsers();
  const existing = users.findIndex(u => u.email === user.email);
  if (existing >= 0) {
    users[existing] = user;
  } else {
    users.push(user);
  }
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

export function registerUser(email: string, password: string, name: string): { success: boolean; error?: string } {
  if (email === ADMIN_EMAIL) {
    return { success: false, error: 'This email is reserved.' };
  }
  const users = getStoredUsers();
  if (users.find(u => u.email === email)) {
    return { success: false, error: 'Email already registered.' };
  }
  saveUser({ email, passwordHash: hashPassword(password), name });
  return { success: true };
}

export function loginUser(email: string, password: string): { success: boolean; isAdmin: boolean; error?: string } {
  if (email === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify({ email, isAdmin: true }));
    return { success: true, isAdmin: true };
  }
  const users = getStoredUsers();
  const user = users.find(u => u.email === email);
  if (!user) {
    return { success: false, isAdmin: false, error: 'Email not registered.' };
  }
  if (user.passwordHash !== hashPassword(password)) {
    return { success: false, isAdmin: false, error: 'Incorrect password.' };
  }
  sessionStorage.setItem(SESSION_KEY, JSON.stringify({ email, isAdmin: false }));
  return { success: true, isAdmin: false };
}

export function getSession(): { email: string; isAdmin: boolean } | null {
  try {
    const data = sessionStorage.getItem(SESSION_KEY);
    return data ? JSON.parse(data) : null;
  } catch {
    return null;
  }
}

export function clearSession(): void {
  sessionStorage.removeItem(SESSION_KEY);
}

// ─── Activation Code System (v2 - multiple codes per user, single-use) ────────

function getAllActivationCodes(): ActivationCodeEntry[] {
  try {
    const data = localStorage.getItem(ACTIVATION_CODES_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

function saveAllActivationCodes(codes: ActivationCodeEntry[]): void {
  localStorage.setItem(ACTIVATION_CODES_KEY, JSON.stringify(codes));
}

/**
 * Generate a new unique activation code for a specific user email.
 * Each call creates a fresh code. Old unused codes remain valid.
 */
export function generateActivationCode(email: string): string {
  const codes = getAllActivationCodes();
  const randomPart = Math.random().toString(36).substring(2, 7).toUpperCase();
  const timePart = Date.now().toString(36).toUpperCase().slice(-4);
  const code = `KP-${randomPart}-${timePart}`;

  const entry: ActivationCodeEntry = {
    code,
    email,
    used: false,
    createdAt: Date.now(),
  };
  codes.push(entry);
  saveAllActivationCodes(codes);
  return code;
}

/**
 * Get all activation codes for a specific user email.
 */
export function getCodesForEmail(email: string): ActivationCodeEntry[] {
  return getAllActivationCodes().filter(c => c.email === email);
}

/**
 * Get the latest unused code for a specific user email (for display).
 */
export function getLatestCodeForEmail(email: string): ActivationCodeEntry | null {
  const codes = getAllActivationCodes()
    .filter(c => c.email === email && !c.used)
    .sort((a, b) => b.createdAt - a.createdAt);
  return codes[0] || null;
}

/**
 * Validate and consume an activation code for a specific user email.
 * - Code must exist
 * - Code must belong to this email
 * - Code must not have been used before
 */
export function validateAndUseActivationCode(code: string, email: string): { valid: boolean; error?: string } {
  const codes = getAllActivationCodes();
  const idx = codes.findIndex(c => c.code === code);

  if (idx === -1) {
    return { valid: false, error: 'Invalid activation code.' };
  }

  const entry = codes[idx];

  if (entry.email !== email) {
    return { valid: false, error: 'This code is not for your account.' };
  }

  if (entry.used) {
    return { valid: false, error: 'This code has already been used.' };
  }

  // Mark as used
  codes[idx] = { ...entry, used: true };
  saveAllActivationCodes(codes);
  return { valid: true };
}

// ─── Activated Emails ─────────────────────────────────────────────────────────

export function getActivatedEmails(): string[] {
  try {
    const data = localStorage.getItem(ACTIVATED_EMAILS_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export function activateEmail(email: string): void {
  const activated = getActivatedEmails();
  if (!activated.includes(email)) {
    activated.push(email);
    localStorage.setItem(ACTIVATED_EMAILS_KEY, JSON.stringify(activated));
  }
}

export function isEmailActivated(email: string): boolean {
  return getActivatedEmails().includes(email);
}

/**
 * Admin direct activation: activates a user immediately and invalidates
 * all their unused activation codes.
 */
export function adminActivateUser(email: string): void {
  // Activate the email
  activateEmail(email);

  // Invalidate all unused codes for this user
  const codes = getAllActivationCodes();
  const updated = codes.map(c =>
    c.email === email && !c.used ? { ...c, used: true } : c
  );
  saveAllActivationCodes(updated);

  // Dispatch storage event so other tabs/components can react
  window.dispatchEvent(new Event('storage'));
}

/**
 * Get all registered users with their activation status.
 */
export function getAllRegisteredUsers(): Array<{ email: string; name: string; isActivated: boolean }> {
  const users = getStoredUsers();
  return users.map(u => ({
    email: u.email,
    name: u.name,
    isActivated: isEmailActivated(u.email),
  }));
}

// Legacy compat: keep old getActivationCodes for any remaining references
export function getActivationCodes(): Record<string, string> {
  const codes = getAllActivationCodes();
  const result: Record<string, string> = {};
  for (const c of codes) {
    if (!c.used) result[c.email] = c.code;
  }
  return result;
}

// ─── Transaction ID Generator ─────────────────────────────────────────────────

/**
 * Generate a unique transaction ID in format: TXN + YYYYMMDDHHMMSS + 4-char random suffix
 */
export function generateTransactionId(): string {
  const now = new Date();
  const pad = (n: number, len = 2) => String(n).padStart(len, '0');
  const datePart =
    now.getFullYear().toString() +
    pad(now.getMonth() + 1) +
    pad(now.getDate()) +
    pad(now.getHours()) +
    pad(now.getMinutes()) +
    pad(now.getSeconds());
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let suffix = '';
  for (let i = 0; i < 4; i++) {
    suffix += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `TXN${datePart}${suffix}`;
}

// ─── Withdrawal Local Records (with Transaction ID & Status) ──────────────────

/**
 * Save a withdrawal record to localStorage with full details.
 */
export function saveWithdrawalLocalRecord(record: WithdrawalLocalRecord): void {
  const records = getWithdrawalLocalRecords();
  records.push(record);
  localStorage.setItem(WITHDRAWAL_RECORDS_KEY, JSON.stringify(records));
}

/**
 * Get all withdrawal records from localStorage.
 * Handles backward compatibility for records missing transactionId or status.
 */
export function getWithdrawalLocalRecords(): WithdrawalLocalRecord[] {
  try {
    const data = localStorage.getItem(WITHDRAWAL_RECORDS_KEY);
    if (!data) return [];
    const records: WithdrawalLocalRecord[] = JSON.parse(data);
    // Backward compatibility: fill missing fields
    return records.map(r => ({
      ...r,
      transactionId: r.transactionId || '',
      status: r.status || 'Transfer Successfully',
    }));
  } catch {
    return [];
  }
}

/**
 * Get withdrawal records for a specific user email.
 */
export function getWithdrawalLocalRecordsByUser(email: string): WithdrawalLocalRecord[] {
  return getWithdrawalLocalRecords().filter(
    r => r.userEmail && r.userEmail.toLowerCase() === email.toLowerCase()
  );
}

/**
 * Get all withdrawal records (for admin view).
 */
export function getAllWithdrawalLocalRecords(): WithdrawalLocalRecord[] {
  return getWithdrawalLocalRecords();
}
