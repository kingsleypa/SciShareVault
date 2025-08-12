import { describe, it, expect, beforeEach } from 'vitest';

// Mock types to simulate Clarity data structures
type Principal = string;
type Response<T, E> = { ok: true; value: T } | { ok: false; error: E };
type UserProfile = { username: string; ipfsHash: string; registeredAt: number };
type ContractState = {
  admin: Principal;
  paused: boolean;
  users: Map<Principal, UserProfile>;
};

// Error codes from user-registry.clar
const ERR_NOT_AUTHORIZED = 300;
const ERR_ZERO_ADDRESS = 301;
const ERR_INVALID_USERNAME = 302;
const ERR_USERNAME_TAKEN = 303;
const ERR_PAUSED = 304;
const ERR_USER_NOT_FOUND = 305;
const ERR_INVALID_IPFS_HASH = 306;

// Constants from user-registry.clar
const MAX_USERNAME_LENGTH = 50;
const MAX_IPFS_HASH_LENGTH = 46;
const ZERO_ADDRESS = 'SP000000000000000000002Q6VF78';

// Mock contract state
let state: ContractState;
let blockHeight: number;

// Mock tx-sender (current caller)
let txSender: Principal;

// Mock contract functions
function isAdmin(): boolean {
  return txSender === state.admin;
}

function ensureNotPaused(): Response<null, number> {
  return state.paused ? { ok: false, error: ERR_PAUSED } : { ok: true, value: null };
}

function validateAddress(addr: Principal): Response<null, number> {
  return addr === ZERO_ADDRESS ? { ok: false, error: ERR_ZERO_ADDRESS } : { ok: true, value: null };
}

function validateUsername(username: string): Response<null, number> {
  if (username.length === 0 || username.length > MAX_USERNAME_LENGTH) {
    return { ok: false, error: ERR_INVALID_USERNAME };
  }
  return { ok: true, value: null };
}

function validateIpfsHash(ipfsHash: string): Response<null, number> {
  if (ipfsHash.length === 0 || ipfsHash.length > MAX_IPFS_HASH_LENGTH) {
    return { ok: false, error: ERR_INVALID_IPFS_HASH };
  }
  return { ok: true, value: null };
}

function transferAdmin(newAdmin: Principal): Response<boolean, number> {
  if (!isAdmin()) {
    return { ok: false, error: ERR_NOT_AUTHORIZED };
  }
  const validateResult = validateAddress(newAdmin);
  if (!validateResult.ok) {
    return validateResult;
  }
  state.admin = newAdmin;
  return { ok: true, value: true };
}

function setPaused(pause: boolean): Response<boolean, number> {
  if (!isAdmin()) {
    return { ok: false, error: ERR_NOT_AUTHORIZED };
  }
  state.paused = pause;
  return { ok: true, value: pause };
}

function registerUser(username: string, ipfsHash: string): Response<boolean, number> {
  const pausedResult = ensureNotPaused();
  if (!pausedResult.ok) {
    return pausedResult;
  }
  const usernameResult = validateUsername(username);
  if (!usernameResult.ok) {
    return usernameResult;
  }
  const ipfsResult = validateIpfsHash(ipfsHash);
  if (!ipfsResult.ok) {
    return ipfsResult;
  }
  if (state.users.has(txSender)) {
    return { ok: false, error: ERR_USERNAME_TAKEN };
  }
  state.users.set(txSender, { username, ipfsHash, registeredAt: blockHeight });
  return { ok: true, value: true };
}

function updateProfile(ipfsHash: string): Response<boolean, number> {
  const pausedResult = ensureNotPaused();
  if (!pausedResult.ok) {
    return pausedResult;
  }
  const ipfsResult = validateIpfsHash(ipfsHash);
  if (!ipfsResult.ok) {
    return ipfsResult;
  }
  const userProfile = state.users.get(txSender);
  if (!userProfile) {
    return { ok: false, error: ERR_USER_NOT_FOUND };
  }
  state.users.set(txSender, { ...userProfile, ipfsHash });
  return { ok: true, value: true };
}

function getUserProfile(user: Principal): Response<UserProfile, number> {
  const profile = state.users.get(user);
  return profile ? { ok: true, value: profile } : { ok: false, error: ERR_USER_NOT_FOUND };
}

function getAdmin(): Principal {
  return state.admin;
}

function isPaused(): boolean {
  return state.paused;
}

// Test suite
describe('User Registry Contract', () => {
  const deployer = 'ST1PQHQKV0RJXZFY1DGX8MNSNYVE3VGZJSRTPGZGM';
  const user1 = 'ST2CY5V39NHDPWS2CXPC5G083N1WYYQ1P2AK7VRBP';
  const user2 = 'ST3J2GVMMM2R07ZFBJDWTYEYAR8FZH5WKDTFJ9AHA';

  beforeEach(() => {
    // Reset state before each test
    state = {
      admin: deployer,
      paused: false,
      users: new Map(),
    };
    blockHeight = 1;
    txSender = deployer;
  });

  it('should initialize with correct state', () => {
    expect(getAdmin()).toBe(deployer);
    expect(isPaused()).toBe(false);
    expect(getUserProfile(user1)).toEqual({ ok: false, error: ERR_USER_NOT_FOUND });
  });

  it('should fail to register with invalid username', () => {
    txSender = user1;
    const result = registerUser('', 'QmTestIPFSHash1234567890123456789012345678901234');
    expect(result).toEqual({ ok: false, error: ERR_INVALID_USERNAME });
  });

  it('should fail to register with invalid IPFS hash', () => {
    txSender = user1;
    const result = registerUser('bob', '');
    expect(result).toEqual({ ok: false, error: ERR_INVALID_IPFS_HASH });
  });

  it('should allow admin to transfer admin role', () => {
    txSender = deployer;
    const result = transferAdmin(user1);
    expect(result).toEqual({ ok: true, value: true });
    expect(getAdmin()).toBe(user1);
  });

  it('should fail to transfer admin role as non-admin', () => {
    txSender = user1;
    const result = transferAdmin(user2);
    expect(result).toEqual({ ok: false, error: ERR_NOT_AUTHORIZED });
  });

  it('should fail to transfer admin to zero address', () => {
    txSender = deployer;
    const result = transferAdmin(ZERO_ADDRESS);
    expect(result).toEqual({ ok: false, error: ERR_ZERO_ADDRESS });
  });

  it('should allow admin to pause and unpause contract', () => {
    txSender = deployer;
    let result = setPaused(true);
    expect(result).toEqual({ ok: true, value: true });
    expect(isPaused()).toBe(true);

    result = setPaused(false);
    expect(result).toEqual({ ok: true, value: false });
    expect(isPaused()).toBe(false);
  });

  it('should fail to register when paused', () => {
    txSender = deployer;
    let result = setPaused(true);
    expect(result).toEqual({ ok: true, value: true });

    txSender = user1;
    result = registerUser('alice', 'QmTestIPFSHash1234567890123456789012345678901234');
    expect(result).toEqual({ ok: false, error: ERR_PAUSED });
  });
});