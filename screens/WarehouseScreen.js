// screens/WarehouseScreen.js
// Ombor boshqaruvi - Admin uchun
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

const WarehouseScreen = ({ 
  products,
  branches,
  onBack,
  onUpdateStock,
  onTransferStock
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBranch, setSelectedBranch] = useState('all');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [showStockModal, setShowStockModal] = useState(false);
  const [showTransferModal, setShowTransferModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  
  const [stockUpdate, setStockUpdate] = useState({
    branch: branches[0],
    quantity: '',
    type: 'add', // add or remove
  });

  const [transfer, setTransfer] = useState({
    fromBranch: branches[0],
    toBranch: branches[1] || branches[0],
    quantity: '',
  });

  // Categories
  const categories = ['all', ...new Set(products.map(p => p.category))];

  // Filter products
  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         product.barcode.includes(searchQuery);
    
    const matchesBranch = selectedBranch === 'all' || 
                         (selectedBranch === 'low' ? 
                           product.stock[Object.keys(product.stock)[0]] < 15 :
                           true);
    
    const matchesCategory = selectedCategory === 'all' || product.category === selectedCategory;
    
    return matchesSearch && matchesBranch && matchesCategory;
  });

  // Calculate total stock
  const getTotalStock = (product) => {
    return Object.values(product.stock).reduce((sum, qty) => sum + qty, 0);
  };

  // Get stock status
  const getStockStatus = (quantity) => {
    if (quantity === 0) return { text: 'Tugagan', color: '#DC2626' };
    if (quantity < 10) return { text: 'Juda kam', color: '#F59E0B' };
    if (quantity < 20) return { text: 'Kam', color: '#F59E0B' };
    return { text: 'Yetarli', color: '#10B981' };
  };

  // Handle stock update
  const handleUpdateStock = () => {
    if (!stockUpdate.quantity || parseInt(stockUpdate.quantity) <= 0) {
      Alert.alert('Xato', 'Miqdorni kiriting');
      return;
    }

    onUpdateStock({
      productId: selectedProduct.id,
      branch: stockUpdate.branch,
      quantity: parseInt(stockUpdate.quantity),
      type: stockUpdate.type
    });

    setShowStockModal(false);
    setStockUpdate({
      branch: branches[0],
      quantity: '',
      type: 'add',
    });
    setSelectedProduct(null);
  };

  // Handle stock transfer
  const handleTransfer = () => {
    if (!transfer.quantity || parseInt(transfer.quantity) <= 0) {
      Alert.alert('Xato', 'Miqdorni kiriting');
      return;
    }

    if (transfer.fromBranch === transfer.toBranch) {
      Alert.alert('Xato', 'Bir xil filialga o\'tkazish mumkin emas');
      return;
    }

    const availableStock = selectedProduct.stock[transfer.fromBranch];
    if (parseInt(transfer.quantity) > availableStock) {
      Alert.alert('Xato', `${transfer.fromBranch}da faqat ${availableStock} dona mavjud`);
      return;
    }

    onTransferStock({
      productId: selectedProduct.id,
      fromBranch: transfer.fromBranch,
      toBranch: transfer.toBranch,
      quantity: parseInt(transfer.quantity)
    });

    setShowTransferModal(false);
    setTransfer({
      fromBranch: branches[0],
      toBranch: branches[1] || branches[0],
      quantity: '',
    });
    setSelectedProduct(null);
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
          <Text style={styles.headerTitle}>Ombor</Text>
          <Text style={styles.headerSubtitle}>Stock boshqaruvi</Text>
        </View>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Search */}
        <View style={styles.searchContainer}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="Mahsulot qidirish..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholderTextColor="#9CA3AF"
          />
        </View>

        {/* Stats Summary */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statIcon}>📦</Text>
            <Text style={styles.statValue}>{products.length}</Text>
            <Text style={styles.statLabel}>Mahsulotlar</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statIcon}>📊</Text>
            <Text style={styles.statValue}>
              {products.reduce((sum, p) => sum + getTotalStock(p), 0)}
            </Text>
            <Text style={styles.statLabel}>Jami stock</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statIcon}>⚠️</Text>
            <Text style={styles.statValue}>
              {products.filter(p => 
                Object.values(p.stock).some(qty => qty < 15)
              ).length}
            </Text>
            <Text style={styles.statLabel}>Kam qolgan</Text>
          </View>
        </View>

        {/* Category Filter */}
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          style={styles.categoryScroll}
          contentContainerStyle={styles.categoryContent}
        >
          {categories.map((cat) => (
            <TouchableOpacity
              key={cat}
              style={[
                styles.categoryButton,
                selectedCategory === cat && styles.categoryButtonActive
              ]}
              onPress={() => setSelectedCategory(cat)}
            >
              <Text style={[
                styles.categoryText,
                selectedCategory === cat && styles.categoryTextActive
              ]}>
                {cat === 'all' ? 'Barchasi' : cat}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Products List */}
        <View style={styles.productsList}>
          {filteredProducts.map((product) => {
            const totalStock = getTotalStock(product);
            const status = getStockStatus(totalStock);
            
            return (
              <View key={product.id} style={styles.productCard}>
                <View style={styles.productHeader}>
                  <View style={styles.productMainInfo}>
                    <Text style={styles.productName}>{product.name}</Text>
                    <Text style={styles.productBarcode}>{product.barcode}</Text>
                  </View>
                  <View style={[styles.productStatus, { backgroundColor: status.color + '20' }]}>
                    <Text style={[styles.productStatusText, { color: status.color }]}>
                      {status.text}
                    </Text>
                  </View>
                </View>

                {/* Price & Total Stock */}
                <View style={styles.productInfo}>
                  <View style={styles.productInfoItem}>
                    <Text style={styles.productInfoLabel}>Narx</Text>
                    <Text style={styles.productInfoValue}>
                      {product.price.toLocaleString()} so'm
                    </Text>
                  </View>
                  <View style={styles.productInfoItem}>
                    <Text style={styles.productInfoLabel}>Jami stock</Text>
                    <Text style={[styles.productInfoValue, { color: '#0052CC' }]}>
                      {totalStock} dona
                    </Text>
                  </View>
                </View>

                {/* Stock by Branch */}
                <View style={styles.stockByBranch}>
                  {branches.map((branch) => {
                    const branchStock = product.stock[branch] || 0;
                    const branchStatus = getStockStatus(branchStock);
                    
                    return (
                      <View key={branch} style={styles.branchStockItem}>
                        <Text style={styles.branchName}>{branch}</Text>
                        <Text style={[styles.branchStock, { color: branchStatus.color }]}>
                          {branchStock} dona
                        </Text>
                      </View>
                    );
                  })}
                </View>

                {/* Actions */}
                <View style={styles.productActions}>
                  <TouchableOpacity 
                    style={styles.actionButton}
                    onPress={() => {
                      setSelectedProduct(product);
                      setShowStockModal(true);
                    }}
                  >
                    <Text style={styles.actionButtonText}>➕ Stock qo'shish</Text>
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={[styles.actionButton, styles.actionButtonSecondary]}
                    onPress={() => {
                      setSelectedProduct(product);
                      setShowTransferModal(true);
                    }}
                  >
                    <Text style={[styles.actionButtonText, styles.actionButtonTextSecondary]}>
                      🔄 Ko'chirish
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          })}
        </View>

        <View style={styles.bottomSpacing} />
      </ScrollView>

      {/* Stock Update Modal */}
      <Modal
        visible={showStockModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowStockModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Stock Yangilash</Text>
              <TouchableOpacity onPress={() => setShowStockModal(false)}>
                <Text style={styles.modalClose}>✕</Text>
              </TouchableOpacity>
            </View>

            {selectedProduct && (
              <View style={styles.modalBody}>
                <Text style={styles.productModalName}>{selectedProduct.name}</Text>
                
                {/* Type Selection */}
                <View style={styles.typeSelector}>
                  <TouchableOpacity
                    style={[
                      styles.typeButton,
                      stockUpdate.type === 'add' && styles.typeButtonActive
                    ]}
                    onPress={() => setStockUpdate({...stockUpdate, type: 'add'})}
                  >
                    <Text style={[
                      styles.typeButtonText,
                      stockUpdate.type === 'add' && styles.typeButtonTextActive
                    ]}>
                      Qo'shish
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[
                      styles.typeButton,
                      stockUpdate.type === 'remove' && styles.typeButtonActive
                    ]}
                    onPress={() => setStockUpdate({...stockUpdate, type: 'remove'})}
                  >
                    <Text style={[
                      styles.typeButtonText,
                      stockUpdate.type === 'remove' && styles.typeButtonTextActive
                    ]}>
                      Olib tashlash
                    </Text>
                  </TouchableOpacity>
                </View>

                {/* Branch Selection */}
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Filial</Text>
                  <View style={styles.branchButtons}>
                    {branches.map((branch) => (
                      <TouchableOpacity
                        key={branch}
                        style={[
                          styles.branchSelectButton,
                          stockUpdate.branch === branch && styles.branchSelectButtonActive
                        ]}
                        onPress={() => setStockUpdate({...stockUpdate, branch})}
                      >
                        <Text style={[
                          styles.branchSelectText,
                          stockUpdate.branch === branch && styles.branchSelectTextActive
                        ]}>
                          {branch}
                        </Text>
                        <Text style={[
                          styles.branchSelectStock,
                          stockUpdate.branch === branch && styles.branchSelectStockActive
                        ]}>
                          {selectedProduct.stock[branch] || 0} dona
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>

                {/* Quantity */}
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Miqdor</Text>
                  <TextInput
                    style={styles.modalInput}
                    placeholder="0"
                    value={stockUpdate.quantity}
                    onChangeText={(text) => setStockUpdate({...stockUpdate, quantity: text})}
                    keyboardType="numeric"
                  />
                </View>
              </View>
            )}

            {/* Actions */}
            <View style={styles.modalActions}>
              <TouchableOpacity 
                style={styles.cancelButton}
                onPress={() => setShowStockModal(false)}
              >
                <Text style={styles.cancelButtonText}>Bekor qilish</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.saveButton}
                onPress={handleUpdateStock}
              >
                <Text style={styles.saveButtonText}>Saqlash</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Transfer Modal */}
      <Modal
        visible={showTransferModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowTransferModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Stock Ko'chirish</Text>
              <TouchableOpacity onPress={() => setShowTransferModal(false)}>
                <Text style={styles.modalClose}>✕</Text>
              </TouchableOpacity>
            </View>

            {selectedProduct && (
              <View style={styles.modalBody}>
                <Text style={styles.productModalName}>{selectedProduct.name}</Text>
                
                {/* From Branch */}
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Qayerdan</Text>
                  <View style={styles.branchButtons}>
                    {branches.map((branch) => (
                      <TouchableOpacity
                        key={branch}
                        style={[
                          styles.branchSelectButton,
                          transfer.fromBranch === branch && styles.branchSelectButtonActive
                        ]}
                        onPress={() => setTransfer({...transfer, fromBranch: branch})}
                      >
                        <Text style={[
                          styles.branchSelectText,
                          transfer.fromBranch === branch && styles.branchSelectTextActive
                        ]}>
                          {branch}
                        </Text>
                        <Text style={[
                          styles.branchSelectStock,
                          transfer.fromBranch === branch && styles.branchSelectStockActive
                        ]}>
                          {selectedProduct.stock[branch] || 0} dona
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>

                <Text style={styles.transferArrow}>↓</Text>

                {/* To Branch */}
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Qayerga</Text>
                  <View style={styles.branchButtons}>
                    {branches.map((branch) => (
                      <TouchableOpacity
                        key={branch}
                        style={[
                          styles.branchSelectButton,
                          transfer.toBranch === branch && styles.branchSelectButtonActive
                        ]}
                        onPress={() => setTransfer({...transfer, toBranch: branch})}
                      >
                        <Text style={[
                          styles.branchSelectText,
                          transfer.toBranch === branch && styles.branchSelectTextActive
                        ]}>
                          {branch}
                        </Text>
                        <Text style={[
                          styles.branchSelectStock,
                          transfer.toBranch === branch && styles.branchSelectStockActive
                        ]}>
                          {selectedProduct.stock[branch] || 0} dona
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>

                {/* Quantity */}
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Miqdor</Text>
                  <TextInput
                    style={styles.modalInput}
                    placeholder="0"
                    value={transfer.quantity}
                    onChangeText={(text) => setTransfer({...transfer, quantity: text})}
                    keyboardType="numeric"
                  />
                </View>
              </View>
            )}

            {/* Actions */}
            <View style={styles.modalActions}>
              <TouchableOpacity 
                style={styles.cancelButton}
                onPress={() => setShowTransferModal(false)}
              >
                <Text style={styles.cancelButtonText}>Bekor qilish</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.saveButton}
                onPress={handleTransfer}
              >
                <Text style={styles.saveButtonText}>Ko'chirish</Text>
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
    marginRight: 12,
  },
  backIcon: {
    fontSize: 24,
    color: '#374151',
  },
  headerTitleContainer: {
    flex: 1,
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
  categoryScroll: {
    marginBottom: 16,
  },
  categoryContent: {
    gap: 10,
  },
  categoryButton: {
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
  categoryButtonActive: {
    backgroundColor: '#0052CC',
  },
  categoryText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
  },
  categoryTextActive: {
    color: '#FFFFFF',
  },
  productsList: {
    gap: 16,
  },
  productCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  productHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  productMainInfo: {
    flex: 1,
  },
  productName: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 4,
  },
  productBarcode: {
    fontSize: 13,
    color: '#6B7280',
  },
  productStatus: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  productStatusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  productInfo: {
    flexDirection: 'row',
    gap: 20,
    marginBottom: 16,
  },
  productInfoItem: {
    flex: 1,
  },
  productInfoLabel: {
    fontSize: 12,
    color: '#9CA3AF',
    marginBottom: 4,
  },
  productInfoValue: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#111827',
  },
  stockByBranch: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    gap: 10,
  },
  branchStockItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  branchName: {
    fontSize: 14,
    color: '#374151',
    fontWeight: '600',
  },
  branchStock: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  productActions: {
    flexDirection: 'row',
    gap: 10,
  },
  actionButton: {
    flex: 1,
    backgroundColor: '#0052CC',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  actionButtonSecondary: {
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#E5E7EB',
  },
  actionButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  actionButtonTextSecondary: {
    color: '#374151',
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
    maxHeight: '80%',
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
  modalBody: {
    paddingHorizontal: 24,
  },
  productModalName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 20,
  },
  typeSelector: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 20,
  },
  typeButton: {
    flex: 1,
    backgroundColor: '#F9FAFB',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  typeButtonActive: {
    backgroundColor: '#0052CC',
  },
  typeButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
  },
  typeButtonTextActive: {
    color: '#FFFFFF',
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 10,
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
    marginBottom: 4,
  },
  branchSelectTextActive: {
    color: '#0052CC',
  },
  branchSelectStock: {
    fontSize: 13,
    color: '#6B7280',
  },
  branchSelectStockActive: {
    color: '#0052CC',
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
  transferArrow: {
    fontSize: 32,
    textAlign: 'center',
    color: '#0052CC',
    marginVertical: 10,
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

export default WarehouseScreen;