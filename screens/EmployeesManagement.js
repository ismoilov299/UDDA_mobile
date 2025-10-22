// screens/EmployeesManagement.js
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

const EmployeesManagement = ({ employees, branches, onBack, onSave }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterRole, setFilterRole] = useState('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null);
  
  // New employee form
  const [newEmployee, setNewEmployee] = useState({
    name: '',
    phone: '',
    password: '',
    role: 'seller',
    branch: branches[0],
    active: true,
  });

  const roles = [
    { id: 'admin', name: 'Administrator', icon: '👑', color: '#DC2626' },
    { id: 'seller', name: 'Sotuvchi', icon: '💼', color: '#059669' },
    { id: 'warehouse', name: 'Ombor', icon: '📦', color: '#F59E0B' },
  ];

  const filteredEmployees = employees.filter(emp => {
    const matchesSearch = emp.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         emp.phone.includes(searchQuery);
    const matchesRole = filterRole === 'all' || emp.role === filterRole;
    return matchesSearch && matchesRole;
  });

  const handleSaveEmployee = () => {
    if (!newEmployee.name || !newEmployee.phone || !newEmployee.password) {
      Alert.alert('Xato', 'Barcha maydonlarni to\'ldiring');
      return;
    }

    if (editingEmployee) {
      // Edit existing
      onSave({ ...editingEmployee, ...newEmployee });
    } else {
      // Add new
      onSave({
        id: Date.now().toString(),
        ...newEmployee,
      });
    }

    setShowAddModal(false);
    setEditingEmployee(null);
    setNewEmployee({
      name: '',
      phone: '',
      password: '',
      role: 'seller',
      branch: branches[0],
      active: true,
    });
  };

  const handleEdit = (employee) => {
    setEditingEmployee(employee);
    setNewEmployee({
      name: employee.name,
      phone: employee.phone,
      password: '',
      role: employee.role,
      branch: employee.branch,
      active: employee.active,
    });
    setShowAddModal(true);
  };

  const handleDelete = (employee) => {
    Alert.alert(
      'O\'chirish',
      `${employee.name}ni o'chirmoqchimisiz?`,
      [
        { text: 'Bekor qilish', style: 'cancel' },
        { 
          text: 'O\'chirish', 
          style: 'destructive',
          onPress: () => onSave({ ...employee, deleted: true })
        }
      ]
    );
  };

  const getRoleInfo = (roleId) => {
    return roles.find(r => r.id === roleId) || roles[1];
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backButton}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Xodimlar Boshqaruvi</Text>
        <TouchableOpacity 
          style={styles.addButton}
          onPress={() => setShowAddModal(true)}
        >
          <Text style={styles.addButtonText}>+ Qo'shish</Text>
        </TouchableOpacity>
      </View>

      {/* Search and Filter */}
      <View style={styles.searchSection}>
        <View style={styles.searchBar}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="Xodim qidirish..."
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>

        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          style={styles.filterScroll}
        >
          <TouchableOpacity
            style={[
              styles.filterButton,
              filterRole === 'all' && styles.filterButtonActive
            ]}
            onPress={() => setFilterRole('all')}
          >
            <Text style={[
              styles.filterText,
              filterRole === 'all' && styles.filterTextActive
            ]}>
              Barchasi ({employees.length})
            </Text>
          </TouchableOpacity>

          {roles.map((role) => (
            <TouchableOpacity
              key={role.id}
              style={[
                styles.filterButton,
                filterRole === role.id && styles.filterButtonActive
              ]}
              onPress={() => setFilterRole(role.id)}
            >
              <Text style={styles.filterIcon}>{role.icon}</Text>
              <Text style={[
                styles.filterText,
                filterRole === role.id && styles.filterTextActive
              ]}>
                {role.name}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Employees List */}
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {filteredEmployees.map((employee) => {
          const roleInfo = getRoleInfo(employee.role);
          
          return (
            <View key={employee.id} style={styles.employeeCard}>
              <View style={styles.employeeMain}>
                <View style={[
                  styles.employeeAvatar,
                  { backgroundColor: roleInfo.color + '20' }
                ]}>
                  <Text style={styles.employeeAvatarText}>
                    {employee.name.charAt(0)}
                  </Text>
                </View>

                <View style={styles.employeeInfo}>
                  <Text style={styles.employeeName}>{employee.name}</Text>
                  <Text style={styles.employeePhone}>{employee.phone}</Text>
                  <View style={styles.employeeDetails}>
                    <View style={[
                      styles.roleBadge,
                      { backgroundColor: roleInfo.color }
                    ]}>
                      <Text style={styles.roleIcon}>{roleInfo.icon}</Text>
                      <Text style={styles.roleText}>{roleInfo.name}</Text>
                    </View>
                    <Text style={styles.employeeBranch}>
                      📍 {employee.branch}
                    </Text>
                  </View>
                </View>

                <View style={styles.employeeActions}>
                  <View style={[
                    styles.statusBadge,
                    employee.active ? styles.statusActive : styles.statusInactive
                  ]}>
                    <Text style={styles.statusText}>
                      {employee.active ? '✓' : '○'}
                    </Text>
                  </View>
                </View>
              </View>

              {/* Stats */}
              <View style={styles.employeeStats}>
                <View style={styles.statItem}>
                  <Text style={styles.statLabel}>Sotuvlar</Text>
                  <Text style={styles.statValue}>{employee.salesCount || 0}</Text>
                </View>
                <View style={styles.statItem}>
                  <Text style={styles.statLabel}>Summa</Text>
                  <Text style={styles.statValue}>
                    {(employee.sales || 0).toLocaleString()}
                  </Text>
                </View>
                <View style={styles.statItem}>
                  <Text style={styles.statLabel}>Reyting</Text>
                  <Text style={styles.statValue}>⭐ {employee.rating || '4.5'}</Text>
                </View>
              </View>

              {/* Action Buttons */}
              <View style={styles.actionButtons}>
                <TouchableOpacity 
                  style={[styles.actionButton, styles.editButton]}
                  onPress={() => handleEdit(employee)}
                >
                  <Text style={styles.actionButtonText}>✏️ Tahrirlash</Text>
                </TouchableOpacity>
                
                <TouchableOpacity 
                  style={[styles.actionButton, styles.deleteButton]}
                  onPress={() => handleDelete(employee)}
                >
                  <Text style={styles.actionButtonText}>🗑️ O'chirish</Text>
                </TouchableOpacity>
              </View>
            </View>
          );
        })}

        {filteredEmployees.length === 0 && (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>👥</Text>
            <Text style={styles.emptyText}>Xodimlar topilmadi</Text>
          </View>
        )}

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Add/Edit Modal */}
      <Modal
        visible={showAddModal}
        animationType="slide"
        transparent={true}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {editingEmployee ? 'Xodimni Tahrirlash' : 'Yangi Xodim'}
              </Text>
              <TouchableOpacity onPress={() => {
                setShowAddModal(false);
                setEditingEmployee(null);
              }}>
                <Text style={styles.modalClose}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalForm}>
              {/* Name */}
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Ism Familiya *</Text>
                <TextInput
                  style={styles.formInput}
                  placeholder="Alisher Karimov"
                  value={newEmployee.name}
                  onChangeText={(text) => setNewEmployee({...newEmployee, name: text})}
                />
              </View>

              {/* Phone */}
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Telefon *</Text>
                <TextInput
                  style={styles.formInput}
                  placeholder="+998901234567"
                  value={newEmployee.phone}
                  onChangeText={(text) => setNewEmployee({...newEmployee, phone: text})}
                  keyboardType="phone-pad"
                />
              </View>

              {/* Password */}
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>
                  Parol {editingEmployee && '(bo\'sh qoldiring o\'zgartirmaslik uchun)'}
                </Text>
                <TextInput
                  style={styles.formInput}
                  placeholder="********"
                  value={newEmployee.password}
                  onChangeText={(text) => setNewEmployee({...newEmployee, password: text})}
                  secureTextEntry
                />
              </View>

              {/* Role */}
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Lavozim *</Text>
                <View style={styles.roleSelector}>
                  {roles.map((role) => (
                    <TouchableOpacity
                      key={role.id}
                      style={[
                        styles.roleOption,
                        newEmployee.role === role.id && styles.roleOptionActive
                      ]}
                      onPress={() => setNewEmployee({...newEmployee, role: role.id})}
                    >
                      <Text style={styles.roleOptionIcon}>{role.icon}</Text>
                      <Text style={styles.roleOptionText}>{role.name}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Branch */}
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Filial *</Text>
                <View style={styles.branchSelector}>
                  {branches.map((branch) => (
                    <TouchableOpacity
                      key={branch}
                      style={[
                        styles.branchOption,
                        newEmployee.branch === branch && styles.branchOptionActive
                      ]}
                      onPress={() => setNewEmployee({...newEmployee, branch})}
                    >
                      <Text style={[
                        styles.branchOptionText,
                        newEmployee.branch === branch && styles.branchOptionTextActive
                      ]}>
                        {branch}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Active Toggle */}
              <View style={styles.formGroup}>
                <View style={styles.toggleRow}>
                  <Text style={styles.formLabel}>Faol</Text>
                  <TouchableOpacity
                    style={[
                      styles.toggle,
                      newEmployee.active && styles.toggleActive
                    ]}
                    onPress={() => setNewEmployee({...newEmployee, active: !newEmployee.active})}
                  >
                    <View style={[
                      styles.toggleThumb,
                      newEmployee.active && styles.toggleThumbActive
                    ]} />
                  </TouchableOpacity>
                </View>
              </View>
            </ScrollView>

            {/* Save Button */}
            <TouchableOpacity 
              style={styles.saveButton}
              onPress={handleSaveEmployee}
            >
              <Text style={styles.saveButtonText}>
                {editingEmployee ? 'Saqlash' : 'Qo\'shish'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F4F6',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'white',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
  },
  backIcon: {
    fontSize: 24,
    color: '#0052CC',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  addButton: {
    backgroundColor: '#0052CC',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  addButtonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 14,
  },
  searchSection: {
    backgroundColor: 'white',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  searchIcon: {
    fontSize: 20,
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 16,
  },
  filterScroll: {
    marginBottom: 8,
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
  },
  filterButtonActive: {
    backgroundColor: '#0052CC',
  },
  filterIcon: {
    fontSize: 16,
    marginRight: 4,
  },
  filterText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
  },
  filterTextActive: {
    color: 'white',
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
  },
  employeeCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
    marginTop: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  employeeMain: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  employeeAvatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  employeeAvatarText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  employeeInfo: {
    flex: 1,
  },
  employeeName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 4,
  },
  employeePhone: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 8,
  },
  employeeDetails: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  roleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  roleIcon: {
    fontSize: 12,
    marginRight: 4,
  },
  roleText: {
    fontSize: 11,
    fontWeight: '600',
    color: 'white',
  },
  employeeBranch: {
    fontSize: 12,
    color: '#6B7280',
  },
  employeeActions: {
    alignItems: 'center',
  },
  statusBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  statusActive: {
    backgroundColor: '#D1FAE5',
  },
  statusInactive: {
    backgroundColor: '#FEE2E2',
  },
  statusText: {
    fontSize: 16,
    color: '#059669',
  },
  employeeStats: {
    flexDirection: 'row',
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 11,
    color: '#9CA3AF',
    marginBottom: 4,
  },
  statValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  editButton: {
    backgroundColor: '#EFF6FF',
  },
  deleteButton: {
    backgroundColor: '#FEE2E2',
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: '600',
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
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: 'white',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '90%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  modalClose: {
    fontSize: 24,
    color: '#9CA3AF',
  },
  modalForm: {
    padding: 20,
  },
  formGroup: {
    marginBottom: 20,
  },
  formLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  formInput: {
    backgroundColor: '#F9FAFB',
    borderWidth: 2,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
  },
  roleSelector: {
    flexDirection: 'row',
    gap: 8,
  },
  roleOption: {
    flex: 1,
    backgroundColor: '#F9FAFB',
    borderWidth: 2,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
  },
  roleOptionActive: {
    borderColor: '#0052CC',
    backgroundColor: '#EFF6FF',
  },
  roleOptionIcon: {
    fontSize: 24,
    marginBottom: 4,
  },
  roleOptionText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6B7280',
  },
  branchSelector: {
    flexDirection: 'row',
    gap: 8,
  },
  branchOption: {
    flex: 1,
    backgroundColor: '#F9FAFB',
    borderWidth: 2,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
  },
  branchOptionActive: {
    borderColor: '#0052CC',
    backgroundColor: '#EFF6FF',
  },
  branchOptionText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
  },
  branchOptionTextActive: {
    color: '#0052CC',
  },
  toggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  toggle: {
    width: 50,
    height: 28,
    backgroundColor: '#D1D5DB',
    borderRadius: 14,
    padding: 2,
    justifyContent: 'center',
  },
  toggleActive: {
    backgroundColor: '#059669',
  },
  toggleThumb: {
    width: 24,
    height: 24,
    backgroundColor: 'white',
    borderRadius: 12,
  },
  toggleThumbActive: {
    alignSelf: 'flex-end',
  },
  saveButton: {
    backgroundColor: '#0052CC',
    margin: 20,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  saveButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default EmployeesManagement;