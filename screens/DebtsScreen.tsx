// screens/DebtsScreen.tsx
// Qarzlar boshqaruvi - Admin va Sotuvchilar uchun
import React, { useState } from 'react';
import {
    Alert,
    Modal,
    SafeAreaView,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

interface Debt {
  id: number;
  customerName: string;
  customerPhone: string;
  amount: number;
  paid: number;
  remaining: number;
  branch: string;
  date: string;
  dueDate: string;
  notes: string;
  status: 'active' | 'paid' | 'overdue';
  employeeName: string;
}

interface DebtsScreenProps {
  debts: Debt[];
  branches: string[];
  currentUser: any;
  onBack: () => void;
  onAddDebt: (debt: any) => void;
  onPayDebt: (debtId: number, amount: number) => void;
  onDeleteDebt: (debtId: number) => void;
}

const DebtsScreen: React.FC<DebtsScreenProps> = ({ 
  debts,
  branches,
  currentUser,
  onBack,
  onAddDebt,
  onPayDebt,
  onDeleteDebt
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<'all' | 'active' | 'paid' | 'overdue'>('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showPayModal, setShowPayModal] = useState(false);
  const [selectedDebt, setSelectedDebt] = useState<Debt | null>(null);
  
  const [newDebt, setNewDebt] = useState({
    customerName: '',
    customerPhone: '',
    amount: '',
    branch: currentUser?.role === 'Administrator' ? branches[0] : currentUser?.branch,
    dueDate: '',
    notes: '',
  });

  const [paymentAmount, setPaymentAmount] = useState('');

  // Filter debts
  const filteredDebts = debts.filter(debt => {
    const matchesSearch = debt.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         debt.customerPhone.includes(searchQuery);
    
    const matchesStatus = selectedStatus === 'all' || debt.status === selectedStatus;
    
    const matchesBranch = currentUser?.role === 'Administrator' || 
                         debt.branch === currentUser?.branch;
    
    return matchesSearch && matchesStatus && matchesBranch;
  });

  // Calculate stats
  const totalDebt = filteredDebts.reduce((sum, d) => sum + d.remaining, 0);
  const activeDebts = filteredDebts.filter(d => d.status === 'active').length;
  const overdueDebts = filteredDebts.filter(d => d.status === 'overdue').length;

  const resetForm = () => {
    setNewDebt({
      customerName: '',
      customerPhone: '',
      amount: '',
      branch: currentUser?.role === 'Administrator' ? branches[0] : currentUser?.branch,
      dueDate: '',
      notes: '',
    });
  };

  const handleAddDebt = () => {
    if (!newDebt.customerName || !newDebt.amount) {
      Alert.alert('Xato', 'Mijoz nomi va summasini kiriting');
      return;
    }

    const amount = parseInt(newDebt.amount);
    if (isNaN(amount) || amount <= 0) {
      Alert.alert('Xato', 'Summani to\'g\'ri kiriting');
      return;
    }

    onAddDebt({
      ...newDebt,
      amount,
      employeeName: currentUser?.name
    });

    setShowAddModal(false);
    resetForm();
  };

  const handlePayDebt = () => {
    if (!selectedDebt) return;

    const amount = parseInt(paymentAmount);
    if (isNaN(amount) || amount <= 0) {
      Alert.alert('Xato', 'Summani to\'g\'ri kiriting');
      return;
    }

    if (amount > selectedDebt.remaining) {
      Alert.alert('Xato', `Qarz summasi: ${selectedDebt.remaining.toLocaleString()} so'm`);
      return;
    }

    onPayDebt(selectedDebt.id, amount);
    setShowPayModal(false);
    setPaymentAmount('');
    setSelectedDebt(null);
  };

  const handleDelete = (debt: Debt) => {
    Alert.alert(
      'O\'chirish',
      'Bu qarzni o\'chirmoqchimisiz?',
      [
        { text: 'Bekor qilish', style: 'cancel' },
        { 
          text: 'O\'chirish', 
          style: 'destructive',
          onPress: () => onDeleteDebt(debt.id)
        }
      ]
    );
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return '#3B82F6';
      case 'paid': return '#10B981';
      case 'overdue': return '#EF4444';
      default: return '#6B7280';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'active': return 'Faol';
      case 'paid': return 'To\'langan';
      case 'overdue': return 'Muddati o\'tgan';
      default: return '';
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backButton}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <View style={styles.headerTitleContainer}>
          <Text style={styles.headerTitle}>Qarzlar</Text>
          <Text style={styles.headerSubtitle}>{filteredDebts.length} ta qarz</Text>
        </View>
        <TouchableOpacity 
          style={styles.addButton}
          onPress={() => setShowAddModal(true)}
        >
          <Text style={styles.addButtonText}>+ Yangi</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Search */}
        <View style={styles.searchContainer}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="Mijoz qidirish..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholderTextColor="#9CA3AF"
          />
        </View>

        {/* Stats Summary */}
        <View style={styles.statsRow}>
          <View style={[styles.statCard, styles.statCardPrimary]}>
            <Text style={styles.statIcon}>💰</Text>
            <Text style={styles.statValue}>
              {(totalDebt / 1000000).toFixed(1)}M
            </Text>
            <Text style={styles.statLabel}>Jami qarz</Text>
          </View>
          <View style={[styles.statCard, styles.statCardInfo]}>
            <Text style={styles.statIcon}>📋</Text>
            <Text style={styles.statValue}>{activeDebts}</Text>
            <Text style={styles.statLabel}>Faol</Text>
          </View>
          <View style={[styles.statCard, styles.statCardDanger]}>
            <Text style={styles.statIcon}>⚠️</Text>
            <Text style={styles.statValue}>{overdueDebts}</Text>
            <Text style={styles.statLabel}>Muddati o'tgan</Text>
          </View>
        </View>

        {/* Status Filter */}
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          style={styles.filterScroll}
          contentContainerStyle={styles.filterContent}
        >
          {(['all', 'active', 'overdue', 'paid'] as const).map((status) => (
            <TouchableOpacity
              key={status}
              style={[
                styles.filterButton,
                selectedStatus === status && styles.filterButtonActive
              ]}
              onPress={() => setSelectedStatus(status)}
            >
              <Text style={[
                styles.filterText,
                selectedStatus === status && styles.filterTextActive
              ]}>
                {status === 'all' && 'Barchasi'}
                {status === 'active' && 'Faol'}
                {status === 'overdue' && 'Muddati o\'tgan'}
                {status === 'paid' && 'To\'langan'}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Debts List */}
        <View style={styles.debtsList}>
          {filteredDebts.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyIcon}>📝</Text>
              <Text style={styles.emptyText}>Qarzlar yo'q</Text>
            </View>
          ) : (
            filteredDebts.map((debt) => (
              <View key={debt.id} style={styles.debtCard}>
                <View style={styles.debtHeader}>
                  <View style={styles.debtMainInfo}>
                    <Text style={styles.customerName}>{debt.customerName}</Text>
                    <Text style={styles.customerPhone}>{debt.customerPhone}</Text>
                  </View>
                  <View style={[
                    styles.statusBadge,
                    { backgroundColor: getStatusColor(debt.status) + '20' }
                  ]}>
                    <Text style={[
                      styles.statusText,
                      { color: getStatusColor(debt.status) }
                    ]}>
                      {getStatusText(debt.status)}
                    </Text>
                  </View>
                </View>

                {/* Amount Info */}
                <View style={styles.amountInfo}>
                  <View style={styles.amountRow}>
                    <Text style={styles.amountLabel}>Jami summa:</Text>
                    <Text style={styles.amountValue}>
                      {debt.amount.toLocaleString()} so'm
                    </Text>
                  </View>
                  <View style={styles.amountRow}>
                    <Text style={styles.amountLabel}>To'langan:</Text>
                    <Text style={[styles.amountValue, styles.paidAmount]}>
                      {debt.paid.toLocaleString()} so'm
                    </Text>
                  </View>
                  <View style={styles.amountRow}>
                    <Text style={styles.amountLabel}>Qolgan:</Text>
                    <Text style={[styles.amountValue, styles.remainingAmount]}>
                      {debt.remaining.toLocaleString()} so'm
                    </Text>
                  </View>
                </View>

                {/* Progress Bar */}
                <View style={styles.progressSection}>
                  <View style={styles.progressBar}>
                    <View 
                      style={[
                        styles.progressFill,
                        { width: `${(debt.paid / debt.amount) * 100}%` }
                      ]} 
                    />
                  </View>
                  <Text style={styles.progressText}>
                    {Math.round((debt.paid / debt.amount) * 100)}% to'langan
                  </Text>
                </View>

                {/* Meta Info */}
                <View style={styles.metaInfo}>
                  <View style={styles.metaItem}>
                    <Text style={styles.metaIcon}>🏢</Text>
                    <Text style={styles.metaText}>{debt.branch}</Text>
                  </View>
                  <View style={styles.metaItem}>
                    <Text style={styles.metaIcon}>👤</Text>
                    <Text style={styles.metaText}>{debt.employeeName}</Text>
                  </View>
                  <View style={styles.metaItem}>
                    <Text style={styles.metaIcon}>📅</Text>
                    <Text style={styles.metaText}>{debt.date}</Text>
                  </View>
                </View>

                {debt.notes && (
                  <View style={styles.notesSection}>
                    <Text style={styles.notesLabel}>Izoh:</Text>
                    <Text style={styles.notesText}>{debt.notes}</Text>
                  </View>
                )}

                {/* Actions */}
                {debt.status !== 'paid' && (
                  <View style={styles.debtActions}>
                    <TouchableOpacity 
                      style={styles.payButton}
                      onPress={() => {
                        setSelectedDebt(debt);
                        setShowPayModal(true);
                      }}
                    >
                      <Text style={styles.payButtonText}>💵 To'lash</Text>
                    </TouchableOpacity>
                    <TouchableOpacity 
                      style={styles.deleteButton}
                      onPress={() => handleDelete(debt)}
                    >
                      <Text style={styles.deleteButtonText}>🗑️</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            ))
          )}
        </View>

        <View style={styles.bottomSpacing} />
      </ScrollView>

      {/* Add Debt Modal */}
      <Modal
        visible={showAddModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => {
          setShowAddModal(false);
          resetForm();
        }}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Yangi Qarz</Text>
              <TouchableOpacity 
                onPress={() => {
                  setShowAddModal(false);
                  resetForm();
                }}
              >
                <Text style={styles.modalClose}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalScroll} showsVerticalScrollIndicator={false}>
              {/* Customer Name */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Mijoz Ismi *</Text>
                <TextInput
                  style={styles.modalInput}
                  placeholder="Ism Familiya"
                  value={newDebt.customerName}
                  onChangeText={(text) => setNewDebt({...newDebt, customerName: text})}
                />
              </View>

              {/* Customer Phone */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Telefon</Text>
                <TextInput
                  style={styles.modalInput}
                  placeholder="+998 90 123 45 67"
                  value={newDebt.customerPhone}
                  onChangeText={(text) => setNewDebt({...newDebt, customerPhone: text})}
                  keyboardType="phone-pad"
                />
              </View>

              {/* Amount */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Summa *</Text>
                <TextInput
                  style={styles.modalInput}
                  placeholder="100000"
                  value={newDebt.amount}
                  onChangeText={(text) => setNewDebt({...newDebt, amount: text})}
                  keyboardType="numeric"
                />
              </View>

              {/* Branch (if admin) */}
              {currentUser?.role === 'Administrator' && (
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Filial</Text>
                  <View style={styles.branchButtons}>
                    {branches.map((branch) => (
                      <TouchableOpacity
                        key={branch}
                        style={[
                          styles.branchSelectButton,
                          newDebt.branch === branch && styles.branchSelectButtonActive
                        ]}
                        onPress={() => setNewDebt({...newDebt, branch})}
                      >
                        <Text style={[
                          styles.branchSelectText,
                          newDebt.branch === branch && styles.branchSelectTextActive
                        ]}>
                          {branch}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              )}

              {/* Due Date */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>To'lov muddati</Text>
                <TextInput
                  style={styles.modalInput}
                  placeholder="DD.MM.YYYY"
                  value={newDebt.dueDate}
                  onChangeText={(text) => setNewDebt({...newDebt, dueDate: text})}
                />
              </View>

              {/* Notes */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Izoh</Text>
                <TextInput
                  style={[styles.modalInput, styles.textArea]}
                  placeholder="Qo'shimcha ma'lumot..."
                  value={newDebt.notes}
                  onChangeText={(text) => setNewDebt({...newDebt, notes: text})}
                  multiline
                  numberOfLines={3}
                />
              </View>
            </ScrollView>

            {/* Actions */}
            <View style={styles.modalActions}>
              <TouchableOpacity 
                style={styles.cancelButton}
                onPress={() => {
                  setShowAddModal(false);
                  resetForm();
                }}
              >
                <Text style={styles.cancelButtonText}>Bekor qilish</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.saveButton}
                onPress={handleAddDebt}
              >
                <Text style={styles.saveButtonText}>Qo'shish</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Pay Debt Modal */}
      <Modal
        visible={showPayModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowPayModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Qarzni To'lash</Text>
              <TouchableOpacity onPress={() => setShowPayModal(false)}>
                <Text style={styles.modalClose}>✕</Text>
              </TouchableOpacity>
            </View>

            {selectedDebt && (
              <View style={styles.modalBody}>
                <Text style={styles.payModalCustomer}>{selectedDebt.customerName}</Text>
                
                <View style={styles.payModalInfo}>
                  <View style={styles.payModalRow}>
                    <Text style={styles.payModalLabel}>Qolgan qarz:</Text>
                    <Text style={styles.payModalValue}>
                      {selectedDebt.remaining.toLocaleString()} so'm
                    </Text>
                  </View>
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>To'lov summasi *</Text>
                  <TextInput
                    style={styles.modalInput}
                    placeholder="0"
                    value={paymentAmount}
                    onChangeText={setPaymentAmount}
                    keyboardType="numeric"
                  />
                </View>

                <View style={styles.quickAmounts}>
                  <TouchableOpacity 
                    style={styles.quickAmountButton}
                    onPress={() => setPaymentAmount((selectedDebt.remaining / 4).toString())}
                  >
                    <Text style={styles.quickAmountText}>25%</Text>
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={styles.quickAmountButton}
                    onPress={() => setPaymentAmount((selectedDebt.remaining / 2).toString())}
                  >
                    <Text style={styles.quickAmountText}>50%</Text>
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={styles.quickAmountButton}
                    onPress={() => setPaymentAmount(selectedDebt.remaining.toString())}
                  >
                    <Text style={styles.quickAmountText}>100%</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}

            <View style={styles.modalActions}>
              <TouchableOpacity 
                style={styles.cancelButton}
                onPress={() => setShowPayModal(false)}
              >
                <Text style={styles.cancelButtonText}>Bekor qilish</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.saveButton}
                onPress={handlePayDebt}
              >
                <Text style={styles.saveButtonText}>To'lash</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: '#F9FAFB',
    justifyContent: 'center',
    alignItems: 'center',
  },
  backIcon: {
    fontSize: 24,
    color: '#374151',
  },
  headerTitleContainer: {
    flex: 1,
    marginLeft: 12,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
  },
  headerSubtitle: {
    fontSize: 13,
    color: '#6B7280',
    marginTop: 2,
  },
  addButton: {
    backgroundColor: '#0052CC',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
  },
  addButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginTop: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  searchIcon: {
    fontSize: 18,
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: '#111827',
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  statCardPrimary: {
    borderTopWidth: 3,
    borderTopColor: '#0052CC',
  },
  statCardInfo: {
    borderTopWidth: 3,
    borderTopColor: '#3B82F6',
  },
  statCardDanger: {
    borderTopWidth: 3,
    borderTopColor: '#EF4444',
  },
  statIcon: {
    fontSize: 28,
    marginBottom: 8,
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 12,
    color: '#6B7280',
  },
  filterScroll: {
    marginBottom: 16,
  },
  filterContent: {
    gap: 10,
  },
  filterButton: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  filterButtonActive: {
    backgroundColor: '#0052CC',
  },
  filterText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
  },
  filterTextActive: {
    color: '#FFFFFF',
  },
  debtsList: {
    gap: 16,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 16,
    color: '#9CA3AF',
  },
  debtCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  debtHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  debtMainInfo: {
    flex: 1,
  },
  customerName: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 4,
  },
  customerPhone: {
    fontSize: 13,
    color: '#6B7280',
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  amountInfo: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    gap: 8,
  },
  amountRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  amountLabel: {
    fontSize: 14,
    color: '#6B7280',
  },
  amountValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  paidAmount: {
    color: '#10B981',
  },
  remainingAmount: {
    color: '#EF4444',
    fontSize: 16,
  },
  progressSection: {
    marginBottom: 16,
  },
  progressBar: {
    height: 8,
    backgroundColor: '#E5E7EB',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 6,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#10B981',
    borderRadius: 4,
  },
  progressText: {
    fontSize: 12,
    color: '#6B7280',
    textAlign: 'right',
  },
  metaInfo: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 12,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  metaIcon: {
    fontSize: 14,
  },
  metaText: {
    fontSize: 12,
    color: '#6B7280',
  },
  notesSection: {
    backgroundColor: '#FEF3C7',
    borderRadius: 10,
    padding: 12,
    marginBottom: 16,
  },
  notesLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#92400E',
    marginBottom: 4,
  },
  notesText: {
    fontSize: 13,
    color: '#78350F',
  },
  debtActions: {
    flexDirection: 'row',
    gap: 10,
  },
  payButton: {
    flex: 1,
    backgroundColor: '#10B981',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  payButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  deleteButton: {
    width: 48,
    backgroundColor: '#FEF2F2',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  deleteButtonText: {
    fontSize: 18,
  },
  bottomSpacing: {
    height: 40,
  },
  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 24,
    paddingBottom: 40,
    maxHeight: '85%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    marginBottom: 24,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#111827',
  },
  modalClose: {
    fontSize: 28,
    color: '#9CA3AF',
    fontWeight: '300',
  },
  modalScroll: {
    paddingHorizontal: 24,
    maxHeight: 400,
  },
  modalBody: {
    paddingHorizontal: 24,
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  modalInput: {
    backgroundColor: '#F9FAFB',
    borderWidth: 2,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 15,
    color: '#111827',
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  branchButtons: {
    gap: 10,
  },
  branchSelectButton: {
    backgroundColor: '#F9FAFB',
    padding: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#F9FAFB',
  },
  branchSelectButtonActive: {
    backgroundColor: '#EFF6FF',
    borderColor: '#0052CC',
  },
  branchSelectText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#374151',
  },
  branchSelectTextActive: {
    color: '#0052CC',
  },
  payModalCustomer: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 16,
  },
  payModalInfo: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
  },
  payModalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  payModalLabel: {
    fontSize: 14,
    color: '#6B7280',
  },
  payModalValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#EF4444',
  },
  quickAmounts: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 12,
  },
  quickAmountButton: {
    flex: 1,
    backgroundColor: '#F3F4F6',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  quickAmountText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 24,
    marginTop: 24,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: '#F3F4F6',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#374151',
    fontSize: 16,
    fontWeight: '600',
  },
  saveButton: {
    flex: 1,
    backgroundColor: '#0052CC',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default DebtsScreen;