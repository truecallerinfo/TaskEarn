// Powered by OnSpace.AI
export const APP_CONFIG = {
  name: 'TaskEarn',
  version: '1.0.0',
  currency: 'USD',
  currencySymbol: '$',
  minWithdrawal: 5,
  dailyBonusBase: 0.10,
  referralBonus: 0.50,
  streakBonuses: {
    7: 1.00,
    30: 5.00,
  },
};

export const LEVEL_CONFIG = {
  bronze: { min: 0, max: 9, multiplier: 1.0, color: '#CD7F32', label: 'Bronze' },
  silver: { min: 10, max: 29, multiplier: 1.1, color: '#9CA3AF', label: 'Silver' },
  gold: { min: 30, max: 79, multiplier: 1.25, color: '#F59E0B', label: 'Gold' },
  platinum: { min: 80, max: Infinity, multiplier: 1.5, color: '#7C3AED', label: 'Platinum' },
};

export const TASK_CATEGORIES = [
  { id: 'all', label: 'All Tasks', icon: 'apps' },
  { id: 'social', label: 'Social Media', icon: 'share' },
  { id: 'install', label: 'App Installs', icon: 'install-mobile' },
  { id: 'survey', label: 'Surveys', icon: 'assignment' },
  { id: 'content', label: 'Content', icon: 'create' },
  { id: 'review', label: 'Reviews', icon: 'star' },
  { id: 'video', label: 'Watch Videos', icon: 'play-circle-filled' },
];

export const WITHDRAWAL_METHODS = [
  { id: 'bkash', label: 'bKash', icon: 'account-balance-wallet', color: '#E2136E' },
  { id: 'nagad', label: 'Nagad', icon: 'account-balance-wallet', color: '#F7941D' },
  { id: 'paypal', label: 'PayPal', icon: 'payment', color: '#003087' },
];
