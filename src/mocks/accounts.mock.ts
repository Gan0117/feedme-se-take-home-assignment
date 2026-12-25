import type { UserAccount } from '../engine/types';

export type DemoAccountPreset = 'manager' | 'normal' | 'vip';

export const SEEDED_ACCOUNTS: UserAccount[] = [
  {
    id: 'demo-manager',
    name: 'Demo Manager',
    email: 'manager@feedme.demo',
    password: 'demo',
    role: 'MANAGER',
    tier: 'NORMAL',
    isSeeded: true,
  },
  {
    id: 'demo-normal',
    name: 'Demo Normal',
    email: 'normal@feedme.demo',
    password: 'demo',
    role: 'CUSTOMER',
    tier: 'NORMAL',
    isSeeded: true,
  },
  {
    id: 'demo-vip',
    name: 'Demo VIP',
    email: 'vip@feedme.demo',
    password: 'demo',
    role: 'CUSTOMER',
    tier: 'VIP',
    isSeeded: true,
  },
];

export const DEMO_PRESET_EMAIL: Record<DemoAccountPreset, string> = {
  manager: 'manager@feedme.demo',
  normal: 'normal@feedme.demo',
  vip: 'vip@feedme.demo',
};
