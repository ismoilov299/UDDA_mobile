// screens/BranchesManagement.js
// Filiallarni to'liq boshqarish - Admin uchun
import { useState } from 'react';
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

const BranchesManagement = ({ 
  branches,
  onBack,
  onAddBranch,
  onUpdateBranch,
  onDeleteBranch
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingBranch, setEditingBranch] = useState(null);
  
  const [newBranch, setNewBranch] = useState({
    name: '',
    address: '',
    phone: '',
    manager: '',
  });

  const filteredBranches = branches.filter(branch => 
    branch.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    branch.address.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const resetForm = () => {
    setNewBranch({
      name: '',
      address: '',
      phone: '',
      manager: '',
    });
    setEditingBranch(null);
  };

  const handleSave = () => {
    if (!newBranch.name || !newBranch.address) {
      Alert.alert('Xato', 'Filial nomi va manzilini kiriting');
      return;
    }

    if (editingBranch) {
      onUpdateBranch({ ...editingBranch, ...newBranch });
    } else {
      onAddBranch(newBranch);
    }

    setShowAddModal(false);
    resetForm();
  };

  const handleEdit = (branch) => {
    setEditingBranch(branch);
    setNewBranch({
      name: branch.name,
      address: branch.address,
      phone: branch.phone || '',
      manager: branch.manager || '',
    });
    setShowAddModal(true);
  };

  const handleDelete = (branch) => {
    Alert.alert(
      'O\'chirish',
      `${branch.name}ni o'chirmoqchimisiz?`,
      [
        { text: 'Bekor qilish', style: 'cancel' },
        { 
          text: 'O\'chirish', 
          style: 'destructive',
          onPress: () => onDeleteBranch(branch.id)
        }
      ]
    );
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
          <Text style={styles.headerTitle}>Filiallar</Text>
          <Text style={styles.headerSubtitle}>{branches.length} ta filial</Text>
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
            placeholder="Filial qidirish..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholderTextColor="#9CA3AF"
          />
        </View>

        {/* Stats Summary */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statIcon}>🏢</Text>
            <Text style={styles.statValue}>{branches.length}</Text>
            <Text style={styles.statLabel}>Filiallar</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statIcon}>👥</Text>
            <Text style={styles.statValue}>
              {branches.reduce((sum, b) => sum + b.employeeCount, 0)}
            </Text>
            <Text style={styles.statLabel}>Xodimlar</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statIcon}>💰</Text>
            <Text style={styles.statValue}>
              {(branches.reduce((sum, b) => sum + b.todaySales, 0) / 1000000).toFixed(1)}M
            </Text>
            <Text style={styles.statLabel}>Bugungi sotuv</Text>
          </View>
        </View>

        {/* Branches List */}
        <View style={styles.branchesList}>
          {filteredBranches.map((branch, index) => (
            <View key={branch.id} style={styles.branchCard}>
              <View style={styles.branchHeader}>
                <View style={styles.branchRank}>
                  <Text style={styles.branchRankText}>#{index + 1}</Text>
                </View>
                <View style={styles.branchMainInfo}>
                  <Text style={styles.branchName}>{branch.name}</Text>
                  <Text style={styles.branchAddress}>{branch.address}</Text>
                </View>
                <View style={styles.branchRating}>
                  <Text style={styles.ratingIcon}>⭐</Text>
                  <Text style={styles.ratingValue}>{branch.rating}</Text>
                </View>
              </View>

              {/* Branch Stats */}
              <View style={styles.branchStats}>
                <View style={styles.branchStatItem}>
                  <Text style={styles.branchStatIcon}>💵</Text>
                  <View>
                    <Text style={styles.branchStatValue}>
                      {(branch.todaySales / 1000000).toFixed(1)}M
                    </Text>
                    <Text style={styles.branchStatLabel}>Sotuv</Text>
                  </View>
                </View>

                <View style={styles.statDivider} />

                <View style={styles.branchStatItem}>
                  <Text style={styles.branchStatIcon}>📊</Text>
                  <View>
                    <Text style={styles.branchStatValue}>{branch.todayCount}</Text>
                    <Text style={styles.branchStatLabel}>Sotuvlar</Text>
                  </View>
                </View>

                <View style={styles.statDivider} />

                <View style={styles.branchStatItem}>
                  <Text style={styles.branchStatIcon}>👥</Text>
                  <View>
                    <Text style={styles.branchStatValue}>{branch.employeeCount}</Text>
                    <Text style={styles.branchStatLabel}>Xodimlar</Text>
                  </View>
                </View>
              </View>

              {/* Manager Info */}
              {branch.manager && (
                <View style={styles.managerInfo}>
                  <Text style={styles.managerIcon}>👤</Text>
                  <Text style={styles.managerText}>Menejer: {branch.manager}</Text>
                </View>
              )}

              {/* Actions */}
              <View style={styles.branchActions}>
                <TouchableOpacity 
                  style={styles.editButton}
                  onPress={() => handleEdit(branch)}
                >
                  <Text style={styles.editButtonText}>✏️ Tahrirlash</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={styles.deleteButton}
                  onPress={() => handleDelete(branch)}
                >
                  <Text style={styles.deleteButtonText}>🗑️ O'chirish</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>

        <View style={styles.bottomSpacing} />
      </ScrollView>

      {/* Add/Edit Modal */}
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
              <Text style={styles.modalTitle}>
                {editingBranch ? 'Filialni Tahrirlash' : 'Yangi Filial'}
              </Text>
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
              {/* Name */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Filial Nomi *</Text>
                <TextInput
                  style={styles.modalInput}
                  placeholder="Filial 4"
                  value={newBranch.name}
                  onChangeText={(text) => setNewBranch({...newBranch, name: text})}
                />
              </View>

              {/* Address */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Manzil *</Text>
                <TextInput
                  style={[styles.modalInput, styles.textArea]}
                  placeholder="Toshkent sh., ..."
                  value={newBranch.address}
                  onChangeText={(text) => setNewBranch({...newBranch, address: text})}
                  multiline
                  numberOfLines={3}
                />
              </View>

              {/* Phone */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Telefon</Text>
                <TextInput
                  style={styles.modalInput}
                  placeholder="+998 90 123 45 67"
                  value={newBranch.phone}
                  onChangeText={(text) => setNewBranch({...newBranch, phone: text})}
                  keyboardType="phone-pad"
                />
              </View>

              {/* Manager */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Menejer</Text>
                <TextInput
                  style={styles.modalInput}
                  placeholder="Ism Familiya"
                  value={newBranch.manager}
                  onChangeText={(text) => setNewBranch({...newBranch, manager: text})}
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
                onPress={handleSave}
              >
                <Text style={styles.saveButtonText}>
                  {editingBranch ? 'Saqlash' : 'Qo\'shish'}
                </Text>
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
    marginBottom: 20,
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
  branchesList: {
    gap: 16,
  },
  branchCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  branchHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    gap: 12,
  },
  branchRank: {
    width: 36,
    height: 36,
    backgroundColor: '#F3F4F6',
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  branchRankText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#374151',
  },
  branchMainInfo: {
    flex: 1,
  },
  branchName: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 3,
  },
  branchAddress: {
    fontSize: 13,
    color: '#6B7280',
  },
  branchRating: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    gap: 4,
  },
  ratingIcon: {
    fontSize: 14,
  },
  ratingValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#92400E',
  },
  branchStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  branchStatItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  branchStatIcon: {
    fontSize: 20,
  },
  branchStatValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#111827',
  },
  branchStatLabel: {
    fontSize: 11,
    color: '#9CA3AF',
    marginTop: 1,
  },
  statDivider: {
    width: 1,
    height: 32,
    backgroundColor: '#E5E7EB',
  },
  managerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    padding: 12,
    borderRadius: 10,
    marginBottom: 16,
    gap: 8,
  },
  managerIcon: {
    fontSize: 18,
  },
  managerText: {
    fontSize: 14,
    color: '#374151',
    fontWeight: '500',
  },
  branchActions: {
    flexDirection: 'row',
    gap: 10,
  },
  editButton: {
    flex: 1,
    backgroundColor: '#EFF6FF',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  editButtonText: {
    color: '#0052CC',
    fontSize: 14,
    fontWeight: '600',
  },
  deleteButton: {
    flex: 1,
    backgroundColor: '#FEF2F2',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  deleteButtonText: {
    color: '#DC2626',
    fontSize: 14,
    fontWeight: '600',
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
    maxHeight: '90%',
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

export default BranchesManagement;