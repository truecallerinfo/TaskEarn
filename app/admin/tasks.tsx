// Powered by OnSpace.AI
import React, { useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, Pressable, ScrollView, KeyboardAvoidingView, Platform, Modal,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAlert } from '@/template';
import { useTasks } from '../../hooks/useTasks';
import { useAuth } from '../../hooks/useAuth';
import { Input, Badge } from '../../components';
import { Button } from '../../components/ui/Button';
import { Colors, Spacing, FontSize, FontWeight, BorderRadius } from '../../constants/theme';
import { TASK_CATEGORIES } from '../../constants/config';
import { Task } from '../../services/types';

const defaultForm = {
  title: '',
  description: '',
  reward: '',
  category: 'social',
  proofType: 'image' as 'image' | 'link' | 'text',
  maxSubmissions: '100',
  deadline: '',
};

export default function AdminTasksScreen() {
  const { tasks, addTask, updateTask, deleteTask } = useTasks();
  const { user } = useAuth();
  const { showAlert } = useAlert();
  const insets = useSafeAreaInsets();
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(defaultForm);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [creating, setCreating] = useState(false);

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.title.trim()) e.title = 'Title required';
    if (!form.description.trim()) e.description = 'Description required';
    if (!form.reward || isNaN(parseFloat(form.reward)) || parseFloat(form.reward) <= 0) e.reward = 'Valid reward required';
    if (!form.maxSubmissions || isNaN(parseInt(form.maxSubmissions))) e.maxSubmissions = 'Valid number required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleCreate = async () => {
    if (!validate()) return;
    setCreating(true);
    const result = await addTask({
      title: form.title.trim(),
      description: form.description.trim(),
      reward: parseFloat(form.reward),
      category: form.category,
      proofType: form.proofType,
      status: 'active',
      createdBy: user?.id || null,
      deadline: form.deadline || null,
      maxSubmissions: parseInt(form.maxSubmissions),
      tags: [form.category],
    });
    setCreating(false);
    if (!result.success) {
      showAlert('Error', result.error || 'Could not create task');
      return;
    }
    setShowModal(false);
    setForm(defaultForm);
    setErrors({});
    showAlert('Task Created', 'New task is now live and visible to users.');
  };

  const handleToggle = async (task: Task) => {
    const newStatus = task.status === 'active' ? 'paused' : 'active';
    await updateTask(task.id, { status: newStatus });
  };

  const handleDelete = (task: Task) => {
    showAlert('Delete Task', `Delete "${task.title}"? This cannot be undone.`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteTask(task.id) },
    ]);
  };

  const renderItem = ({ item }: { item: Task }) => (
    <View style={styles.card}>
      <View style={styles.cardTop}>
        <View style={{ flex: 1, gap: 4 }}>
          <Text style={styles.taskTitle} numberOfLines={1}>{item.title}</Text>
          <View style={styles.metaRow}>
            <Badge label={item.category} variant="info" size="sm" />
            <Badge label={item.status} variant={item.status === 'active' ? 'success' : 'warning'} size="sm" />
          </View>
        </View>
        <Text style={styles.taskReward}>${item.reward.toFixed(2)}</Text>
      </View>
      <View style={styles.statsRow}>
        <Text style={styles.stat}>{item.currentSubmissions}/{item.maxSubmissions} submissions</Text>
        <Text style={styles.stat}>{item.proofType} proof</Text>
      </View>
      <View style={styles.cardActions}>
        <Pressable style={styles.toggleBtn} onPress={() => handleToggle(item)}>
          <MaterialIcons name={item.status === 'active' ? 'pause' : 'play-arrow'} size={16} color="#a78bfa" />
          <Text style={styles.toggleText}>{item.status === 'active' ? 'Pause' : 'Activate'}</Text>
        </Pressable>
        <Pressable style={styles.deleteBtn} onPress={() => handleDelete(item)}>
          <MaterialIcons name="delete" size={16} color={Colors.error} />
          <Text style={styles.deleteText}>Delete</Text>
        </Pressable>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
        <Text style={styles.title}>Manage Tasks</Text>
        <Pressable style={styles.addBtn} onPress={() => setShowModal(true)}>
          <MaterialIcons name="add" size={20} color="#fff" />
          <Text style={styles.addBtnText}>New Task</Text>
        </Pressable>
      </View>

      <FlatList
        data={tasks}
        keyExtractor={i => i.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        renderItem={renderItem}
        ItemSeparatorComponent={() => <View style={{ height: Spacing.md }} />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <MaterialIcons name="work-off" size={48} color="#6B7280" />
            <Text style={styles.emptyText}>No tasks yet. Create one!</Text>
          </View>
        }
      />

      <Modal visible={showModal} animationType="slide" presentationStyle="pageSheet">
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
          <View style={styles.modal}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Create New Task</Text>
              <Pressable onPress={() => { setShowModal(false); setForm(defaultForm); setErrors({}); }}>
                <MaterialIcons name="close" size={24} color={Colors.textPrimary} />
              </Pressable>
            </View>
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.modalContent}>
              <Input label="Task Title" placeholder="e.g. Follow our Instagram" value={form.title} onChangeText={t => setForm(f => ({ ...f, title: t }))} error={errors.title} />
              <Input label="Description" placeholder="Describe the task in detail..." value={form.description} onChangeText={t => setForm(f => ({ ...f, description: t }))} multiline numberOfLines={4} error={errors.description} />
              <Input label="Reward (USD)" placeholder="0.50" value={form.reward} onChangeText={t => setForm(f => ({ ...f, reward: t }))} keyboardType="decimal-pad" leftIcon="attach-money" error={errors.reward} />
              <Input label="Max Submissions" placeholder="100" value={form.maxSubmissions} onChangeText={t => setForm(f => ({ ...f, maxSubmissions: t }))} keyboardType="numeric" leftIcon="people" error={errors.maxSubmissions} />

              <Text style={styles.fieldLabel}>Category</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
                {TASK_CATEGORIES.filter(c => c.id !== 'all').map(c => (
                  <Pressable key={c.id} onPress={() => setForm(f => ({ ...f, category: c.id }))} style={[styles.chip, form.category === c.id && styles.chipActive]}>
                    <Text style={[styles.chipText, form.category === c.id && styles.chipTextActive]}>{c.label}</Text>
                  </Pressable>
                ))}
              </ScrollView>

              <Text style={styles.fieldLabel}>Proof Type</Text>
              <View style={styles.proofTypes}>
                {(['image', 'link', 'text'] as const).map(pt => (
                  <Pressable key={pt} onPress={() => setForm(f => ({ ...f, proofType: pt }))} style={[styles.proofChip, form.proofType === pt && styles.chipActive]}>
                    <MaterialIcons name={pt === 'image' ? 'photo-camera' : pt === 'link' ? 'link' : 'text-fields'} size={16} color={form.proofType === pt ? '#fff' : Colors.textSecondary} />
                    <Text style={[styles.chipText, form.proofType === pt && styles.chipTextActive]}>{pt}</Text>
                  </Pressable>
                ))}
              </View>

              <Button label="Create Task" onPress={handleCreate} loading={creating} fullWidth size="lg" />
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f0e17' },
  header: { backgroundColor: '#1e1b4b', padding: Spacing.lg, paddingBottom: Spacing.md, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  title: { fontSize: FontSize.xxl, fontWeight: FontWeight.bold, color: '#fff' },
  addBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: Colors.primary, borderRadius: BorderRadius.md, paddingVertical: 8, paddingHorizontal: 14 },
  addBtnText: { color: '#fff', fontWeight: FontWeight.semibold, fontSize: FontSize.sm },
  list: { padding: Spacing.lg, paddingBottom: 100 },
  card: { backgroundColor: '#1e1b4b', borderRadius: BorderRadius.lg, padding: Spacing.md, gap: Spacing.sm },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: Spacing.md },
  taskTitle: { fontSize: FontSize.md, fontWeight: FontWeight.semibold, color: '#e2e8f0' },
  metaRow: { flexDirection: 'row', gap: 6 },
  taskReward: { fontSize: FontSize.xl, fontWeight: FontWeight.bold, color: Colors.primary, flexShrink: 0 },
  statsRow: { flexDirection: 'row', gap: Spacing.lg },
  stat: { fontSize: FontSize.xs, color: '#6B7280' },
  cardActions: { flexDirection: 'row', gap: Spacing.md, justifyContent: 'flex-end' },
  toggleBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, borderWidth: 1, borderColor: '#a78bfa', borderRadius: BorderRadius.md, paddingVertical: 6, paddingHorizontal: 10 },
  toggleText: { fontSize: FontSize.xs, color: '#a78bfa', fontWeight: FontWeight.semibold },
  deleteBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, borderWidth: 1, borderColor: Colors.error, borderRadius: BorderRadius.md, paddingVertical: 6, paddingHorizontal: 10 },
  deleteText: { fontSize: FontSize.xs, color: Colors.error, fontWeight: FontWeight.semibold },
  empty: { alignItems: 'center', paddingTop: 80, gap: Spacing.md },
  emptyText: { fontSize: FontSize.md, color: '#6B7280' },
  modal: { flex: 1, backgroundColor: Colors.background },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: Spacing.lg, borderBottomWidth: 1, borderBottomColor: Colors.borderLight },
  modalTitle: { fontSize: FontSize.xl, fontWeight: FontWeight.bold, color: Colors.textPrimary },
  modalContent: { padding: Spacing.lg, gap: Spacing.md, paddingBottom: 60 },
  fieldLabel: { fontSize: FontSize.sm, color: Colors.textSecondary, fontWeight: '500' },
  chips: { flexDirection: 'row', gap: Spacing.sm, paddingBottom: 4 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: BorderRadius.full, backgroundColor: Colors.surfaceAlt, borderWidth: 1, borderColor: Colors.border },
  chipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  chipText: { fontSize: FontSize.sm, fontWeight: FontWeight.medium, color: Colors.textSecondary },
  chipTextActive: { color: '#fff' },
  proofTypes: { flexDirection: 'row', gap: Spacing.md },
  proofChip: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 10, borderRadius: BorderRadius.md, backgroundColor: Colors.surfaceAlt, borderWidth: 1, borderColor: Colors.border },
});
