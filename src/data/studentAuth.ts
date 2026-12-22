import { HOSTELS } from '@/data/campusData'

export interface StudentUser {
  id: string
  name: string
  email: string
  rollNo: string
  hostelId: string
  hostelName: string
  hostelWing: string
  roomNo: string
  verifiedAt: string
  isDemo?: boolean
}

export interface StoredStudentAccount extends StudentUser {
  password: string
}

export interface AuthResult {
  ok: boolean
  student?: StudentUser
  error?: string
}

export const STUDENT_SESSION_KEY = 'campusdrop_student_session_v1'
export const STUDENT_ACCOUNTS_KEY = 'campusdrop_student_accounts_v1'

const defaultHostel = HOSTELS.find((h) => h.id === 'H7') || HOSTELS[6]

export const SEEDED_DEMO_STUDENT: StoredStudentAccount = {
  id: 'stu-demo-001',
  name: 'Aarav Sharma',
  email: 'btech10247.23@bitmesra.ac.in',
  password: 'campus123',
  rollNo: 'BTECH/10247/23',
  hostelId: defaultHostel.id,
  hostelName: defaultHostel.name,
  hostelWing: defaultHostel.wing,
  roomNo: 'B-314',
  verifiedAt: new Date().toISOString(),
  isDemo: true,
}

export const SAMPLE_SIGNUP_DEFAULTS = {
  name: 'Priya Nair',
  email: 'btech10428.23@bitmesra.ac.in',
  rollNo: 'BTECH/10428/23',
  hostelId: 'H8',
  roomNo: 'C-208',
  password: 'campus123',
}

function toPublicStudent(account: StoredStudentAccount): StudentUser {
  const { password: _password, ...student } = account
  void _password
  return student
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase()
}

function deriveNameFromEmail(email: string): string {
  const local = email.split('@')[0] || 'Student'
  return local
    .split(/[._-]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')
}

export function loadStudentAccounts(): StoredStudentAccount[] {
  try {
    const raw = localStorage.getItem(STUDENT_ACCOUNTS_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed) && parsed.length > 0) {
        const hasSeed = parsed.some(
          (acc) => normalizeEmail(acc.email || '') === SEEDED_DEMO_STUDENT.email
        )
        return hasSeed ? parsed : [SEEDED_DEMO_STUDENT, ...parsed]
      }
    }
  } catch {
    // ignore storage errors
  }
  return [SEEDED_DEMO_STUDENT]
}

export function saveStudentAccounts(accounts: StoredStudentAccount[]): void {
  try {
    localStorage.setItem(STUDENT_ACCOUNTS_KEY, JSON.stringify(accounts))
  } catch {
    // ignore storage errors
  }
}

export function loadStudentSession(): StudentUser | null {
  try {
    const raw = localStorage.getItem(STUDENT_SESSION_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (parsed && typeof parsed.email === 'string' && typeof parsed.name === 'string') {
        return parsed as StudentUser
      }
    }
  } catch {
    // ignore storage errors
  }
  return null
}

export function saveStudentSession(student: StudentUser): void {
  try {
    localStorage.setItem(STUDENT_SESSION_KEY, JSON.stringify(student))
  } catch {
    // ignore storage errors
  }
}

export function clearStudentSession(): void {
  try {
    localStorage.removeItem(STUDENT_SESSION_KEY)
  } catch {
    // ignore storage errors
  }
}

export function authenticateStudent(emailInput: string, passwordInput: string): AuthResult {
  const email = normalizeEmail(emailInput)
  const password = passwordInput.trim()

  if (!email || !email.includes('@')) {
    return { ok: false, error: 'Enter a valid campus email address.' }
  }
  if (password.length < 4) {
    return { ok: false, error: 'Password must be at least 4 characters.' }
  }

  const accounts = loadStudentAccounts()
  const existing = accounts.find((acc) => normalizeEmail(acc.email) === email)

  if (existing) {
    if (existing.password !== password) {
      return {
        ok: false,
        error: 'Incorrect password for this account. Try the Quick Fill demo button.',
      }
    }
    const verified: StoredStudentAccount = {
      ...existing,
      verifiedAt: new Date().toISOString(),
    }
    const nextAccounts = accounts.map((acc) =>
      normalizeEmail(acc.email) === email ? verified : acc
    )
    saveStudentAccounts(nextAccounts)
    const student = toPublicStudent(verified)
    saveStudentSession(student)
    return { ok: true, student }
  }

  // Smooth demo fallback: any other valid email + 4+ char password creates a verified demo session
  const guestHostel = HOSTELS.find((h) => h.id === 'H7') || HOSTELS[6]
  const dummyAccount: StoredStudentAccount = {
    id: `stu-${Date.now().toString(36)}`,
    name: deriveNameFromEmail(email),
    email,
    password,
    rollNo: `BTECH/${10000 + Math.floor(Math.random() * 899)}/24`,
    hostelId: guestHostel.id,
    hostelName: guestHostel.name,
    hostelWing: guestHostel.wing,
    roomNo: 'A-204',
    verifiedAt: new Date().toISOString(),
    isDemo: true,
  }
  saveStudentAccounts([dummyAccount, ...accounts.slice(0, 19)])
  const student = toPublicStudent(dummyAccount)
  saveStudentSession(student)
  return { ok: true, student }
}

export function registerStudent(payload: {
  name: string
  email: string
  rollNo: string
  hostelId: string
  roomNo: string
  password: string
}): AuthResult {
  const name = payload.name.trim()
  const email = normalizeEmail(payload.email)
  const rollNo = payload.rollNo.trim().toUpperCase() || `BTECH/${10300 + Math.floor(Math.random() * 600)}/24`
  const roomNo = payload.roomNo.trim().toUpperCase() || 'B-201'
  const password = payload.password.trim()

  if (name.length < 2) {
    return { ok: false, error: 'Enter your full student name.' }
  }
  if (!email || !email.includes('@')) {
    return { ok: false, error: 'Enter a valid campus email address.' }
  }
  if (password.length < 4) {
    return { ok: false, error: 'Choose a password of at least 4 characters.' }
  }

  const hostel = HOSTELS.find((h) => h.id === payload.hostelId) || HOSTELS[6]
  const accounts = loadStudentAccounts().filter((acc) => normalizeEmail(acc.email) !== email)

  const newAccount: StoredStudentAccount = {
    id: `stu-${Date.now().toString(36)}`,
    name,
    email,
    password,
    rollNo,
    hostelId: hostel.id,
    hostelName: hostel.name,
    hostelWing: hostel.wing,
    roomNo,
    verifiedAt: new Date().toISOString(),
    isDemo: true,
  }

  saveStudentAccounts([newAccount, ...accounts.slice(0, 19)])
  const student = toPublicStudent(newAccount)
  saveStudentSession(student)
  return { ok: true, student }
}

export function getStudentInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'ST'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}

export function getStudentFirstName(name: string): string {
  return name.trim().split(/\s+/)[0] || 'Student'
}
