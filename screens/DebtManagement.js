// screens/DebtManagement.js - QARZLAR BOSHQARUVI ✅
// Qarzlarni qo'shish, to'lov qilish, ko'rish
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

export default function DebtManagement({ 
  debts,
  products,
  branches,
  currentUser,
  onBack,
  onAddDebt,
  onPayDebt,
}) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [showPayModal, setShowPayModal] = useState(false);
  const [selectedDebt, setSelectedDebt] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all'); // all, active, paid, overdue

  // New debt form
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [selectedProducts, setSelectedProducts] = useState([]);
  const [dueDate, setDueDate] = useState('');
  const [note, setNote] = useState('');
  const [showProductModal, setShowProductModal] = useState(false);
  
  // Payment form
  const [paymentAmount, setPaymentAmount] = useState('');

  // Filter debts
  const filteredDebts = debts.filter(debt => {
    const matchesSearch = 
      debt.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      debt.phone.includes(searchQuery);
    
    const matchesFilter = 
      filterStatus === 'all' ||
      debt.status === filterStatus;
    
    return matchesSearch && matchesFilter;
  });

  // Calculate totals
  const totalDebts = debts.reduce((sum, d) => sum + d.totalAmount, 0);
  const totalRemaining = debts.reduce((sum, d) => sum + d.remainingAmount, 0);
  const totalPaid = totalDebts - totalRemaining;
  const activeDebtsCount = debts.filter(d => d.status === 'active').length;

  // Add product to cart
  const addProductToCart = (product) => {
    const existingProduct = selectedProducts.find(p => p.id === product.id);
    
    if (existingProduct) {
      setSelectedProducts(selectedProducts.map(p => 
        p.id === product.id 
          ? { ...p, quantity: p.quantity + 1 }
          : p
      ));
    } else {
      setSelectedProducts([...selectedProducts, { 
        id: product.id,
        name: product.name,
        quantity: 1,
        price: product.price
      }]);
    }
    setShowProductModal(false);
  };

  // Remove product from cart
  const removeProductFromCart = (productId) => {
    setSelectedProducts(selectedProducts.filter(p => p.id !== productId));
  };

  // Update product quantity
  const updateProductQuantity = (productId, delta) => {
    setSelectedProducts(selectedProducts.map(p => {
      if (p.id === productId) {
        const newQuantity = p.quantity + delta;
        if (newQuantity <= 0) return null;
        return { ...p, quantity: newQuantity };
      }
      return p;
    }).filter(Boolean));
  };

  // Calculate total amount
  const calculateTotal = () => {
    return selectedProducts.reduce((sum, item) => 
      sum + (item.price * item.quantity), 0
    );
  };

  // Handle add debt
  const handleAddDebt = () => {
    if (!customerName.trim()) {
      Alert.alert('Xatolik', 'Mijoz ismini kiriting');
      return;
    }
    if (!customerPhone.trim()) {
      Alert.alert('Xatolik', 'Telefon raqamini kiriting');
      return;
    }
    if (selectedProducts.length === 0) {
      Alert.alert('Xatolik', 'Kamida bitta mahsulot tanlang');
      return;
    }

    const totalAmount = calculateTotal();
    
    // Calculate due date (default 30 days from now)
    const dueDateObj = dueDate ? new Date(dueDate) : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

    const newDebt = {
      customerName: customerName.trim(),
      phone: customerPhone.trim(),
      productsList: selectedProducts,
      totalAmount: totalAmount,
      dueDate: dueDateObj.toISOString().split('T')[0],
      branch: currentUser.branch === 'Admin' ? branches[0] : currentUser.branch,
      seller: {
        id: currentUser.id,
        name: currentUser.name
      },
      note: note.trim()
    };

    onAddDebt(newDebt);

    // Reset form
    setCustomerName('');
    setCustomerPhone('');
    setSelectedProducts([]);
    setDueDate('');
    setNote('');
    setShowAddModal(false);
  };

  // Handle payment
  const handlePayment = () => {
    const amount = parseInt(paymentAmount);
    
    if (!amount || amount <= 0) {
      Alert.alert('Xatolik', 'To\'lov summasini kiriting');
      return;
    }
    if (amount > selectedDebt.remainingAmount) {
      Alert.alert('Xatolik', 'To\'lov summasi qarzdan ko\'p');
      return;
    }

    onPayDebt(selectedDebt.id, amount);
    
    setPaymentAmount('');
    setShowPayModal(false);
    setSelectedDebt(null);
  };

  // Get status color
  const getStatusColor = (status) => {
    switch (status) {
      case 'paid': return '#10B981';
      case 'active': return '#F59E0B';
      case 'overdue': return '#EF4444';
      default: return '#6B7280';
    }
  };

  // Get status text
  const getStatusText = (status) => {
    switch (status) {
      case 'paid': return '✓ To\'langan';
      case 'active': return '⏳ Aktiv';
      case 'overdue': return '⚠️ Muddati o\'tgan';
      default: return status;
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
          <Text style={styles.headerSubtitle}>Biz bergan qarzlar</Text>
        </View>
        <TouchableOpacity 
          onPress={() => setShowAddModal(true)}
          style={styles.addButton}
        >
          <Text style={styles.addButtonText}>+ Yangi</Text>
        </TouchableOpacity>
      </View>

      {/* Statistics */}
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        style={styles.statsContainer}
      >
        <View style={[styles.statCard, { backgroundColor: '#DBEAFE' }]}>
          <Text style={styles.statIcon}>📊</Text>
          <Text style={styles.statValue}>{activeDebtsCount}</Text>
          <Text style={styles.statLabel}>Faol Qarzlar</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: '#FEE2E2' }]}>
          <Text style={styles.statIcon}>💰</Text>
          <Text style={styles.statValue}>{(totalRemaining / 1000000).toFixed(1)}M</Text>
          <Text style={styles.statLabel}>Qolgan Summa</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: '#D1FAE5' }]}>
          <Text style={styles.statIcon}>✓</Text>
          <Text style={styles.statValue}>{(totalPaid / 1000000).toFixed(1)}M</Text>
          <Text style={styles.statLabel}>To'langan</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: '#FEF3C7' }]}>
          <Text style={styles.statIcon}>📋</Text>
          <Text style={styles.statValue}>{debts.length}</Text>
          <Text style={styles.statLabel}>Jami Qarzlar</Text>
        </View>
      </ScrollView>

      {/* Search */}
      <View style={styles.searchContainer}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          style={styles.searchInput}
          placeholder="Mijoz nomi yoki telefon..."
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      {/* Filter */}
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        style={styles.filterContainer}
      >
        <TouchableOpacity 
          style={[styles.filterButton, filterStatus === 'all' && styles.filterButtonActive]}
          onPress={() => setFilterStatus('all')}
        >
          <Text style={[styles.filterButtonText, filterStatus === 'all' && styles.filterButtonTextActive]}>
            Barchasi ({debts.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.filterButton, filterStatus === 'active' && styles.filterButtonActive]}
          onPress={() => setFilterStatus('active')}
        >
          <Text style={[styles.filterButtonText, filterStatus === 'active' && styles.filterButtonTextActive]}>
            Aktiv ({activeDebtsCount})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.filterButton, filterStatus === 'paid' && styles.filterButtonActive]}
          onPress={() => setFilterStatus('paid')}
        >
          <Text style={[styles.filterButtonText, filterStatus === 'paid' && styles.filterButtonTextActive]}>
            To'langan ({debts.filter(d => d.status === 'paid').length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.filterButton, filterStatus === 'overdue' && styles.filterButtonActive]}
          onPress={() => setFilterStatus('overdue')}
        >
          <Text style={[styles.filterButtonText, filterStatus === 'overdue' && styles.filterButtonTextActive]}>
            Muddati o'tgan ({debts.filter(d => d.status === 'overdue').length})
          </Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Debts List */}
      <ScrollView style={styles.listContainer}>
        {filteredDebts.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>📋</Text>
            <Text style={styles.emptyText}>Qarzlar topilmadi</Text>
          </View>
        ) : (
          filteredDebts.map((debt) => (
            <View key={debt.id} style={styles.debtCard}>
              <View style={styles.debtHeader}>
                <View style={styles.debtCustomerInfo}>
                  <Text style={styles.debtCustomerName}>{debt.customerName}</Text>
                  <Text style={styles.debtPhone}>📱 {debt.phone}</Text>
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

              {/* Products List */}
              {debt.productsList && debt.productsList.length > 0 && (
                <View style={styles.productsContainer}>
                  <Text style={styles.productsTitle}>📦 Mahsulotlar:</Text>
                  {debt.productsList.map((item, index) => (
                    <View key={index} style={styles.productItem}>
                      <Text style={styles.productName}>
                        • {item.name} × {item.quantity}
                      </Text>
                      <Text style={styles.productPrice}>
                        {(item.price * item.quantity / 1000).toFixed(0)}K so'm
                      </Text>
                    </View>
                  ))}
                </View>
              )}

              {debt.note ? (
                <Text style={styles.debtNote}>💬 {debt.note}</Text>
              ) : null}

              <View style={styles.debtAmounts}>
                <View style={styles.amountItem}>
                  <Text style={styles.amountLabel}>Jami:</Text>
                  <Text style={styles.amountValue}>
                    {(debt.totalAmount / 1000).toFixed(0)}K so'm
                  </Text>
                </View>
                <View style={styles.amountItem}>
                  <Text style={styles.amountLabel}>Qolgan:</Text>
                  <Text style={[styles.amountValue, { color: '#EF4444' }]}>
                    {(debt.remainingAmount / 1000).toFixed(0)}K so'm
                  </Text>
                </View>
              </View>

              {/* Progress Bar */}
              <View style={styles.progressContainer}>
                <View style={styles.progressBar}>
                  <View 
                    style={[
                      styles.progressFill, 
                      { 
                        width: `${debt.totalAmount > 0 ? ((debt.totalAmount - debt.remainingAmount) / debt.totalAmount) * 100 : 0}%`,
                        backgroundColor: getStatusColor(debt.status)
                      }
                    ]} 
                  />
                </View>
                <Text style={styles.progressText}>
                  {debt.totalAmount > 0 ? (((debt.totalAmount - debt.remainingAmount) / debt.totalAmount) * 100).toFixed(0) : 0}%
                </Text>
              </View>

              <View style={styles.debtFooter}>
                <View style={styles.debtInfo}>
                  <Text style={styles.debtInfoText}>📍 {debt.branch}</Text>
                  <Text style={styles.debtInfoText}>👤 {debt.seller?.name || 'Unknown'}</Text>
                  <Text style={styles.debtInfoText}>
                    📅 {new Date(debt.givenDate).toLocaleDateString('uz-UZ')}
                  </Text>
                  <Text style={styles.debtInfoText}>
                    ⏰ {new Date(debt.dueDate).toLocaleDateString('uz-UZ')}
                  </Text>
                </View>

                {debt.status !== 'paid' && (
                  <TouchableOpacity
                    style={styles.payButton}
                    onPress={() => {
                      setSelectedDebt(debt);
                      setShowPayModal(true);
                    }}
                  >
                    <Text style={styles.payButtonText}>💵 To'lash</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          ))
        )}
      </ScrollView>

      {/* Add Debt Modal */}
      <Modal
        visible={showAddModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowAddModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Yangi Qarz</Text>
              <TouchableOpacity onPress={() => setShowAddModal(false)}>
                <Text style={styles.modalClose}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalContent}>
              <Text style={styles.inputLabel}>Mijoz ismi *</Text>
              <TextInput
                style={styles.input}
                placeholder="Masalan: Rustam Karimov"
                value={customerName}
                onChangeText={setCustomerName}
              />

              <Text style={styles.inputLabel}>Telefon raqam *</Text>
              <TextInput
                style={styles.input}
                placeholder="998901234567"
                value={customerPhone}
                onChangeText={setCustomerPhone}
                keyboardType="phone-pad"
              />

              <Text style={styles.inputLabel}>Mahsulotlar *</Text>
              <TouchableOpacity 
                style={styles.selectProductButton}
                onPress={() => setShowProductModal(true)}
              >
                <Text style={styles.selectProductText}>
                  {selectedProducts.length === 0 
                    ? '+ Mahsulot tanlash' 
                    : `${selectedProducts.length} ta mahsulot`}
                </Text>
              </TouchableOpacity>

              {/* Selected Products */}
              {selectedProducts.length > 0 && (
                <View style={styles.selectedProductsContainer}>
                  {selectedProducts.map((item, index) => (
                    <View key={index} style={styles.selectedProductItem}>
                      <View style={styles.selectedProductInfo}>
                        <Text style={styles.selectedProductName}>{item.name}</Text>
                        <Text style={styles.selectedProductPrice}>
                          {item.quantity} × {(item.price / 1000).toFixed(0)}K = {(item.quantity * item.price / 1000).toFixed(0)}K
                        </Text>
                      </View>
                      <View style={styles.quantityControls}>
                        <TouchableOpacity 
                          style={styles.quantityButton}
                          onPress={() => updateProductQuantity(item.id, -1)}
                        >
                          <Text style={styles.quantityButtonText}>−</Text>
                        </TouchableOpacity>
                        <Text style={styles.quantityText}>{item.quantity}</Text>
                        <TouchableOpacity 
                          style={styles.quantityButton}
                          onPress={() => updateProductQuantity(item.id, 1)}
                        >
                          <Text style={styles.quantityButtonText}>+</Text>
                        </TouchableOpacity>
                        <TouchableOpacity 
                          style={styles.removeButton}
                          onPress={() => removeProductFromCart(item.id)}
                        >
                          <Text style={styles.removeButtonText}>🗑️</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  ))}
                  <View style={styles.totalContainer}>
                    <Text style={styles.totalLabel}>Jami:</Text>
                    <Text style={styles.totalValue}>
                      {(calculateTotal() / 1000).toFixed(0)}K so'm
                    </Text>
                  </View>
                </View>
              )}

              <Text style={styles.inputLabel}>Izoh</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Qo'shimcha ma'lumot..."
                value={note}
                onChangeText={setNote}
                multiline
                numberOfLines={3}
              />
            </ScrollView>

            <View style={styles.modalFooter}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => setShowAddModal(false)}
              >
                <Text style={styles.cancelButtonText}>Bekor qilish</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.saveButton}
                onPress={handleAddDebt}
              >
                <Text style={styles.saveButtonText}>Saqlash</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Product Selection Modal */}
      <Modal
        visible={showProductModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowProductModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Mahsulot tanlang</Text>
              <TouchableOpacity onPress={() => setShowProductModal(false)}>
                <Text style={styles.modalClose}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalContent}>
              {products.map((product) => (
                <TouchableOpacity
                  key={product.id}
                  style={styles.productSelectItem}
                  onPress={() => addProductToCart(product)}
                >
                  <View>
                    <Text style={styles.productSelectName}>{product.name}</Text>
                    <Text style={styles.productSelectPrice}>
                      {(product.price / 1000).toFixed(0)}K so'm
                    </Text>
                  </View>
                  <Text style={styles.productSelectIcon}>+</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Payment Modal */}
      <Modal
        visible={showPayModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowPayModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>To'lov qilish</Text>
              <TouchableOpacity onPress={() => setShowPayModal(false)}>
                <Text style={styles.modalClose}>✕</Text>
              </TouchableOpacity>
            </View>

            {selectedDebt && (
              <View style={styles.modalContent}>
                <View style={styles.paymentInfo}>
                  <Text style={styles.paymentInfoLabel}>Mijoz:</Text>
                  <Text style={styles.paymentInfoValue}>{selectedDebt.customerName}</Text>
                </View>
                <View style={styles.paymentInfo}>
                  <Text style={styles.paymentInfoLabel}>Qolgan qarz:</Text>
                  <Text style={[styles.paymentInfoValue, { color: '#EF4444' }]}>
                    {(selectedDebt.remainingAmount / 1000).toFixed(0)}K so'm
                  </Text>
                </View>

                <Text style={styles.inputLabel}>To'lov summasi</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Summa kiriting..."
                  value={paymentAmount}
                  onChangeText={setPaymentAmount}
                  keyboardType="numeric"
                />

                <View style={styles.quickAmounts}>
                  {[25, 50, 75, 100].map(percent => {
                    const amount = Math.floor(selectedDebt.remainingAmount * percent / 100);
                    return (
                      <TouchableOpacity
                        key={percent}
                        style={styles.quickAmountButton}
                        onPress={() => setPaymentAmount(amount.toString())}
                      >
                        <Text style={styles.quickAmountText}>{percent}%</Text>
                        <Text style={styles.quickAmountValue}>
                          {(amount / 1000).toFixed(0)}K
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>
            )}

            <View style={styles.modalFooter}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => setShowPayModal(false)}
              >
                <Text style={styles.cancelButtonText}>Bekor qilish</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.saveButton}
                onPress={handlePayment}
              >
                <Text style={styles.saveButtonText}>To'lash</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  backIcon: {
    fontSize: 24,
    color: '#334155',
  },
  headerTitleContainer: {
    flex: 1,
    marginLeft: 16,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#0F172A',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#64748B',
    marginTop: 2,
  },
  addButton: {
    backgroundColor: '#EF4444',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  addButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 14,
  },
  statsContainer: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  statCard: {
    padding: 16,
    borderRadius: 12,
    marginRight: 12,
    minWidth: 120,
    alignItems: 'center',
  },
  statIcon: {
    fontSize: 24,
    marginBottom: 8,
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#0F172A',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 11,
    color: '#64748B',
    textAlign: 'center',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    margin: 16,
    marginBottom: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  searchIcon: {
    fontSize: 18,
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: '#0F172A',
  },
  filterContainer: {
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    marginRight: 8,
    backgroundColor: '#F1F5F9',
  },
  filterButtonActive: {
    backgroundColor: '#EF4444',
  },
  filterButtonText: {
    fontSize: 13,
    color: '#64748B',
    fontWeight: '500',
  },
  filterButtonTextActive: {
    color: 'white',
  },
  listContainer: {
    flex: 1,
    paddingHorizontal: 16,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 16,
    color: '#64748B',
  },
  debtCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  debtHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  debtCustomerInfo: {
    flex: 1,
  },
  debtCustomerName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0F172A',
    marginBottom: 4,
  },
  debtPhone: {
    fontSize: 13,
    color: '#64748B',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  productsContainer: {
    backgroundColor: '#F8FAFC',
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
  },
  productsTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#475569',
    marginBottom: 8,
  },
  productItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  productName: {
    fontSize: 13,
    color: '#0F172A',
  },
  productPrice: {
    fontSize: 13,
    fontWeight: '600',
    color: '#0F172A',
  },
  debtNote: {
    fontSize: 13,
    color: '#64748B',
    marginBottom: 12,
    fontStyle: 'italic',
  },
  debtAmounts: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  amountItem: {
    flex: 1,
  },
  amountLabel: {
    fontSize: 12,
    color: '#64748B',
    marginBottom: 4,
  },
  amountValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0F172A',
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  progressBar: {
    flex: 1,
    height: 8,
    backgroundColor: '#E2E8F0',
    borderRadius: 4,
    overflow: 'hidden',
    marginRight: 8,
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  progressText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#64748B',
    minWidth: 40,
    textAlign: 'right',
  },
  debtFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  debtInfo: {
    flex: 1,
  },
  debtInfoText: {
    fontSize: 11,
    color: '#94A3B8',
    marginBottom: 2,
  },
  payButton: {
    backgroundColor: '#10B981',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  payButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 12,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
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
    borderBottomColor: '#E2E8F0',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#0F172A',
  },
  modalClose: {
    fontSize: 24,
    color: '#64748B',
  },
  modalContent: {
    padding: 20,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#334155',
    marginBottom: 8,
    marginTop: 12,
  },
  input: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    color: '#0F172A',
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  selectProductButton: {
    backgroundColor: '#F1F5F9',
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderStyle: 'dashed',
  },
  selectProductText: {
    textAlign: 'center',
    color: '#64748B',
    fontSize: 14,
    fontWeight: '500',
  },
  selectedProductsContainer: {
    marginTop: 12,
    backgroundColor: '#F8FAFC',
    padding: 12,
    borderRadius: 8,
  },
  selectedProductItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  selectedProductInfo: {
    flex: 1,
  },
  selectedProductName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0F172A',
    marginBottom: 4,
  },
  selectedProductPrice: {
    fontSize: 12,
    color: '#64748B',
  },
  quantityControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  quantityButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#E2E8F0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  quantityButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0F172A',
  },
  quantityText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#0F172A',
    minWidth: 20,
    textAlign: 'center',
  },
  removeButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#FEE2E2',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 4,
  },
  removeButtonText: {
    fontSize: 12,
  },
  totalContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 12,
    marginTop: 8,
    borderTopWidth: 2,
    borderTopColor: '#E2E8F0',
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0F172A',
  },
  totalValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#EF4444',
  },
  productSelectItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  productSelectName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0F172A',
    marginBottom: 4,
  },
  productSelectPrice: {
    fontSize: 13,
    color: '#64748B',
  },
  productSelectIcon: {
    fontSize: 24,
    color: '#10B981',
  },
  paymentInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  paymentInfoLabel: {
    fontSize: 14,
    color: '#64748B',
  },
  paymentInfoValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#0F172A',
  },
  quickAmounts: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 16,
  },
  quickAmountButton: {
    flex: 1,
    backgroundColor: '#F1F5F9',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  quickAmountText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#64748B',
    marginBottom: 4,
  },
  quickAmountValue: {
    fontSize: 11,
    color: '#94A3B8',
  },
  modalFooter: {
    flexDirection: 'row',
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    gap: 12,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: '#F1F5F9',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#64748B',
    fontWeight: 'bold',
    fontSize: 14,
  },
  saveButton: {
    flex: 1,
    backgroundColor: '#EF4444',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  saveButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 14,
  },
});