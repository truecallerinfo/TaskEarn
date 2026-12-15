// Powered by OnSpace.AI
import React, { createContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { supabase } from '../services/supabase';
import { Task, Submission, mapDbTask, mapDbSubmission } from '../services/types';

interface TaskContextType {
  tasks: Task[];
  submissions: Submission[];
  isLoading: boolean;
  loadTasks: () => Promise<void>;
  loadSubmissions: () => Promise<void>;
  addTask: (task: Omit<Task, 'id' | 'createdAt' | 'currentSubmissions'>) => Promise<{ success: boolean; error?: string }>;
  updateTask: (id: string, updates: Partial<Task>) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  submitTask: (submission: {
    taskId: string; userId: string; userName: string;
    proofType: string; proofContent: string; reward: number;
  }) => Promise<{ success: boolean; error?: string }>;
  approveSubmission: (id: string) => Promise<void>;
  rejectSubmission: (id: string, reason: string) => Promise<void>;
  getUserSubmissions: (userId: string) => Submission[];
  hasUserSubmitted: (taskId: string, userId: string) => boolean;
}

export const TaskContext = createContext<TaskContextType | undefined>(undefined);

export function TaskProvider({ children }: { children: ReactNode }) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadTasks = useCallback(async () => {
    const { data, error } = await supabase
      .from('tasks')
      .select('*')
      .order('created_at', { ascending: false });
    if (data) setTasks(data.map(mapDbTask));
    setIsLoading(false);
  }, []);

  const loadSubmissions = useCallback(async () => {
    const { data } = await supabase
      .from('submissions')
      .select('*')
      .order('submitted_at', { ascending: false });
    if (data) setSubmissions(data.map(mapDbSubmission));
  }, []);

  useEffect(() => {
    loadTasks();
    loadSubmissions();
  }, [loadTasks, loadSubmissions]);

  const addTask = async (taskData: Omit<Task, 'id' | 'createdAt' | 'currentSubmissions'>) => {
    const { data, error } = await supabase.from('tasks').insert({
      title: taskData.title,
      description: taskData.description,
      reward: taskData.reward,
      category: taskData.category,
      proof_type: taskData.proofType,
      status: taskData.status,
      created_by: taskData.createdBy,
      deadline: taskData.deadline,
      max_submissions: taskData.maxSubmissions,
      tags: taskData.tags,
      current_submissions: 0,
    }).select().single();
    if (error) return { success: false, error: error.message };
    if (data) setTasks(prev => [mapDbTask(data), ...prev]);
    return { success: true };
  };

  const updateTask = async (id: string, updates: Partial<Task>) => {
    const dbUpdates: Record<string, any> = {};
    if (updates.title !== undefined) dbUpdates.title = updates.title;
    if (updates.description !== undefined) dbUpdates.description = updates.description;
    if (updates.reward !== undefined) dbUpdates.reward = updates.reward;
    if (updates.status !== undefined) dbUpdates.status = updates.status;
    if (updates.maxSubmissions !== undefined) dbUpdates.max_submissions = updates.maxSubmissions;
    if (updates.currentSubmissions !== undefined) dbUpdates.current_submissions = updates.currentSubmissions;
    await supabase.from('tasks').update(dbUpdates).eq('id', id);
    setTasks(prev => prev.map(t => t.id === id ? { ...t, ...updates } : t));
  };

  const deleteTask = async (id: string) => {
    await supabase.from('tasks').delete().eq('id', id);
    setTasks(prev => prev.filter(t => t.id !== id));
  };

  const submitTask = async ({ taskId, userId, userName, proofType, proofContent, reward }: {
    taskId: string; userId: string; userName: string;
    proofType: string; proofContent: string; reward: number;
  }) => {
    const alreadySubmitted = submissions.some(s => s.taskId === taskId && s.userId === userId);
    if (alreadySubmitted) return { success: false, error: 'You have already submitted this task' };

    const task = tasks.find(t => t.id === taskId);
    if (!task) return { success: false, error: 'Task not found' };
    if (task.currentSubmissions >= task.maxSubmissions) {
      return { success: false, error: 'Task submission limit reached' };
    }

    const { data, error } = await supabase.from('submissions').insert({
      task_id: taskId,
      user_id: userId,
      user_name: userName,
      proof_type: proofType,
      proof_content: proofContent,
      reward,
      status: 'pending',
    }).select().single();

    if (error) return { success: false, error: error.message };

    // Increment task submission count
    await supabase.from('tasks').update({
      current_submissions: task.currentSubmissions + 1,
    }).eq('id', taskId);

    if (data) setSubmissions(prev => [mapDbSubmission(data), ...prev]);
    setTasks(prev => prev.map(t =>
      t.id === taskId ? { ...t, currentSubmissions: t.currentSubmissions + 1 } : t
    ));
    return { success: true };
  };

  const approveSubmission = async (id: string) => {
    const now = new Date().toISOString();
    await supabase.from('submissions').update({
      status: 'approved',
      reviewed_at: now,
    }).eq('id', id);
    setSubmissions(prev => prev.map(s =>
      s.id === id ? { ...s, status: 'approved' as const, reviewedAt: now } : s
    ));
  };

  const rejectSubmission = async (id: string, reason: string) => {
    const now = new Date().toISOString();
    await supabase.from('submissions').update({
      status: 'rejected',
      reviewed_at: now,
      rejection_reason: reason,
    }).eq('id', id);
    setSubmissions(prev => prev.map(s =>
      s.id === id ? { ...s, status: 'rejected' as const, reviewedAt: now, rejectionReason: reason } : s
    ));
  };

  const getUserSubmissions = (userId: string) =>
    submissions.filter(s => s.userId === userId);

  const hasUserSubmitted = (taskId: string, userId: string) =>
    submissions.some(s => s.taskId === taskId && s.userId === userId);

  return (
    <TaskContext.Provider value={{
      tasks, submissions, isLoading,
      loadTasks, loadSubmissions,
      addTask, updateTask, deleteTask,
      submitTask, approveSubmission, rejectSubmission,
      getUserSubmissions, hasUserSubmitted,
    }}>
      {children}
    </TaskContext.Provider>
  );
}
