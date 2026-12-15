// Powered by OnSpace.AI

export type UserRole = 'user' | 'admin';
export type UserLevel = 'bronze' | 'silver' | 'gold' | 'platinum';
export type TaskStatus = 'active' | 'paused' | 'completed' | 'draft';
export type ProofType = 'image' | 'link' | 'text';
export type SubmissionStatus = 'pending' | 'approved' | 'rejected';
export type TransactionType = 'earning' | 'bonus' | 'referral' | 'withdrawal';
export type NotificationType = 'success' | 'info' | 'warning' | 'bonus' | 'referral';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  balance: number;
  pendingBalance: number;
  totalEarned: number;
  completedTasks: number;
  level: UserLevel;
  streak: number;
  lastBonusDate: string | null;
  referralCode: string;
  referredBy: string | null;
  referralCount: number;
  avatar: string | null;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  reward: number;
  category: string;
  proofType: ProofType;
  status: TaskStatus;
  createdBy: string | null;
  createdAt: string;
  deadline: string | null;
  maxSubmissions: number;
  currentSubmissions: number;
  tags: string[];
}

export interface Submission {
  id: string;
  taskId: string;
  userId: string;
  userName: string;
  proofType: ProofType;
  proofContent: string;
  status: SubmissionStatus;
  submittedAt: string;
  reward: number;
  reviewedAt?: string;
  rejectionReason?: string;
}

export interface Transaction {
  id: string;
  userId: string;
  type: TransactionType;
  amount: number;
  description: string;
  status: SubmissionStatus;
  createdAt: string;
  taskId?: string;
  withdrawalMethod?: string;
  withdrawalAccount?: string;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: NotificationType;
  read: boolean;
  createdAt: string;
}

export interface WithdrawalRequest {
  id: string;
  userId: string;
  userName: string;
  amount: number;
  method: string;
  account: string;
  status: SubmissionStatus;
  requestedAt: string;
  processedAt?: string;
  rejectionReason?: string;
}

// DB row → app type mappers
export function mapDbUser(row: any): User {
  return {
    id: row.id,
    name: row.display_name || row.username || row.email?.split('@')[0] || 'User',
    email: row.email,
    role: (row.role as UserRole) || 'user',
    balance: parseFloat(row.balance) || 0,
    pendingBalance: parseFloat(row.pending_balance) || 0,
    totalEarned: parseFloat(row.total_earned) || 0,
    completedTasks: row.completed_tasks || 0,
    level: (row.level as UserLevel) || 'bronze',
    streak: row.streak || 0,
    lastBonusDate: row.last_bonus_date || null,
    referralCode: row.referral_code || '',
    referredBy: row.referred_by || null,
    referralCount: row.referral_count || 0,
    avatar: row.avatar || null,
  };
}

export function mapDbTask(row: any): Task {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    reward: parseFloat(row.reward),
    category: row.category,
    proofType: row.proof_type as ProofType,
    status: row.status as TaskStatus,
    createdBy: row.created_by,
    createdAt: row.created_at,
    deadline: row.deadline,
    maxSubmissions: row.max_submissions,
    currentSubmissions: row.current_submissions,
    tags: row.tags || [],
  };
}

export function mapDbSubmission(row: any): Submission {
  return {
    id: row.id,
    taskId: row.task_id,
    userId: row.user_id,
    userName: row.user_name,
    proofType: row.proof_type as ProofType,
    proofContent: row.proof_content,
    status: row.status as SubmissionStatus,
    submittedAt: row.submitted_at,
    reward: parseFloat(row.reward),
    reviewedAt: row.reviewed_at,
    rejectionReason: row.rejection_reason,
  };
}

export function mapDbTransaction(row: any): Transaction {
  return {
    id: row.id,
    userId: row.user_id,
    type: row.type as TransactionType,
    amount: parseFloat(row.amount),
    description: row.description,
    status: row.status as SubmissionStatus,
    createdAt: row.created_at,
    taskId: row.task_id,
    withdrawalMethod: row.withdrawal_method,
    withdrawalAccount: row.withdrawal_account,
  };
}

export function mapDbNotification(row: any): Notification {
  return {
    id: row.id,
    userId: row.user_id,
    title: row.title,
    message: row.message,
    type: row.type as NotificationType,
    read: row.read,
    createdAt: row.created_at,
  };
}

export function mapDbWithdrawal(row: any): WithdrawalRequest {
  return {
    id: row.id,
    userId: row.user_id,
    userName: row.user_name,
    amount: parseFloat(row.amount),
    method: row.method,
    account: row.account,
    status: row.status as SubmissionStatus,
    requestedAt: row.requested_at,
    processedAt: row.processed_at,
    rejectionReason: row.rejection_reason,
  };
}
