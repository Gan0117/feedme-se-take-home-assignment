import type { CustomerTier, UserAccount, UserRole, UserSession } from '../engine/types';
import { DEMO_PRESET_EMAIL, type DemoAccountPreset } from '../mocks/accounts.mock';
import { readAccounts, readSession, writeAccounts, writeSession } from '../store/syncStore';
import { getServiceConfig, waitLatency } from './serviceConfig';

export interface LoginCredentials {
  email: string;
  password: string;
  expectedRole?: UserRole;
}

export interface SignupPayload {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  tier: CustomerTier;
}

export class AuthServiceError extends Error {
  readonly code: 'INVALID_INPUT' | 'INVALID_CREDENTIALS' | 'EMAIL_EXISTS' | 'ROLE_MISMATCH';

  constructor(
    code: 'INVALID_INPUT' | 'INVALID_CREDENTIALS' | 'EMAIL_EXISTS' | 'ROLE_MISMATCH',
    message: string
  ) {
    super(message);
    this.name = 'AuthServiceError';
    this.code = code;
  }
}

function toSession(account: UserAccount): UserSession {
  return {
    id: account.id,
    name: account.name,
    email: account.email,
    role: account.role,
    tier: account.role === 'MANAGER' ? 'NORMAL' : account.tier,
    isSeeded: account.isSeeded,
  };
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export const authApi = {
  async login(credentials: LoginCredentials): Promise<UserSession> {
    await waitLatency(getServiceConfig().authLatencyMs);
    const email = credentials.email.trim().toLowerCase();
    const password = credentials.password;

    if (!isValidEmail(email)) {
      throw new AuthServiceError('INVALID_INPUT', 'Please enter a valid email address.');
    }
    if (password.length < 4) {
      throw new AuthServiceError('INVALID_INPUT', 'Password must be at least 4 characters.');
    }

    const accounts = readAccounts();
    const match = accounts.find((acc) => acc.email.toLowerCase() === email);

    if (!match || match.password !== password) {
      throw new AuthServiceError('INVALID_CREDENTIALS', 'Incorrect email or password.');
    }

    if (credentials.expectedRole && match.role !== credentials.expectedRole) {
      const roleLabel = match.role === 'MANAGER' ? 'Manager' : 'Customer';
      throw new AuthServiceError(
        'ROLE_MISMATCH',
        `This account is registered as a ${roleLabel}. Please switch the role toggle.`
      );
    }

    const session = toSession(match);
    writeSession(session);
    return session;
  },

  async signup(payload: SignupPayload): Promise<UserSession> {
    await waitLatency(getServiceConfig().authLatencyMs);
    const name = payload.name.trim();
    const email = payload.email.trim().toLowerCase();
    const password = payload.password;

    if (!name) {
      throw new AuthServiceError('INVALID_INPUT', 'Display name is required.');
    }
    if (!isValidEmail(email)) {
      throw new AuthServiceError('INVALID_INPUT', 'Please enter a valid email address.');
    }
    if (password.length < 4) {
      throw new AuthServiceError('INVALID_INPUT', 'Password must be at least 4 characters.');
    }

    const accounts = readAccounts();
    if (accounts.some((acc) => acc.email.toLowerCase() === email)) {
      throw new AuthServiceError('EMAIL_EXISTS', 'An account with this email already exists.');
    }

    const newAccount: UserAccount = {
      id: `user-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      name,
      email,
      password,
      role: payload.role,
      tier: payload.role === 'MANAGER' ? 'NORMAL' : payload.tier,
      isSeeded: false,
    };

    writeAccounts([...accounts, newAccount]);
    const session = toSession(newAccount);
    writeSession(session);
    return session;
  },

  async loginAsDemo(preset: DemoAccountPreset): Promise<UserSession> {
    await waitLatency(getServiceConfig().authLatencyMs);
    const email = DEMO_PRESET_EMAIL[preset];
    const accounts = readAccounts();
    const match = accounts.find((acc) => acc.email.toLowerCase() === email);
    if (!match) {
      throw new AuthServiceError('INVALID_CREDENTIALS', 'Seeded demo account is unavailable.');
    }
    const session = toSession(match);
    writeSession(session);
    return session;
  },

  async logout(): Promise<void> {
    writeSession(null);
  },

  getCurrentSession(): UserSession | null {
    return readSession();
  },
};
