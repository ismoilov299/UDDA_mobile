// screens/ProductsManagement.js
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

const ProductsManagement = ({ products, branches, onBack, onSave }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [showStockModal, setShowStockModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  
  const [newProduct, setNewProduct] = useState({
    name: '',
    barcode: '',
    price: '',
    category: 'Qisqichlar',
    stock: {},
  });

  const categories = [
    { id: 'all', name: 'Barchasi', count: products.length },
    { id: 'Qisqichlar', name: 'Qisqichlar', count: products.filter(p => p.category === 'Qisqichlar').length },
    { id: 'Asboblar', name: 'Asboblar', count: products.filter(p => p.category === 'Asboblar').length },
    { id: 'Qismlar', name: 'Qismlar', count: products.filter(p => p.category === 'Qismlar').length },
  ];

  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         p.barcode.includes(searchQuery);
    const matchesCategory = filterCategory === 'all' || p.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  const handleSaveProduct = () => {
    if (!newProduct.name || !newProduct.barcode || !newProduct.price) {
      Alert.alert('Xato', 'Barcha majburiy maydonlarni to\'ldiring');
      return;
    }

    // Initialize stock for all branches if new product
    if (!editingProduct) {
      const initialStock = {};
      branches.forEach(branch => {
        initialStock[branch] = 0;
      });
      newProduct.stock = initialStock;
    }

    if (editingProduct) {
      onSave({ ...editingProduct, ...newProduct });
    } else {
      onSave({
        id: Date.now(),
        ...newProduct,
        price: parseFloat(newProduct.price),
      });
    }

    setShowAddModal(false);
    setEditingProduct(null);
    setNewProduct({
      name: '',
      barcode: '',
      price: '',
      category: 'Qisqichlar',
      stock: {},
    });
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
    setNewProduct({
      name: product.name,
      barcode: product.barcode,
      price: product.price.toString(),
      category: product.category,
      stock: product.stock,
    });
    setShowAddModal(true);
  };

  const handleDelete = (product) => {
    Alert.alert(
      'O\'chirish',
      `${product.name}ni o'chirmoqchimisiz?`,
      [
        { text: 'Bekor qilish', style: 'cancel' },
        { 
          text: 'O\'chirish', 
          style: 'destructive',
          onPress: () => onSave({ ...product, deleted: true })
        }
      ]
    );
  };

  const getTotalStock = (product) => {
    return Object.values(product.stock).reduce((sum, qty) => sum + qty, 0);
  };

  const isLowStock = (product) => {
    return Object.values(product.stock).some(qty => qty < 15);
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backButton}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Mahsulotlar</Text>
        <TouchableOpacity 
          style={styles.addButton}
          onPress={() => setShowAddModal(true)}
        >
          <Text style={styles.addButtonText}>+ Qo'shish</Text>
        </TouchableOpacity>
      </View>

      {/* Stats Bar */}
      <View style={styles.statsBar}>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{products.length}</Text>
          <Text style={styles.statLabel}>Jami</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={[styles.statValue, { color: '#F59E0B' }]}>
            {products.filter(p => isLowStock(p)).length}
          </Text>
          <Text style={styles.statLabel}>Kam</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={[styles.statValue, { color: '#059669' }]}>
            {products.filter(p => getTotalStock(p) > 50).length}
          </Text>
          <Text style={styles.statLabel}>Yaxshi</Text>
        </View>
      </View>

      {/* Search and Filter */}
      <View style={styles.searchSection}>
        <View style={styles.searchBar}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="Mahsulot qidirish..."
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>

        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          style={styles.filterScroll}
        >
          {categories.map((cat) => (
            <TouchableOpacity
              key={cat.id}
              style={[
                styles.filterButton,
                filterCategory === cat.id && styles.filterButtonActive
              ]}
              onPress={() => setFilterCategory(cat.id)}
            >
              <Text style={[
                styles.filterText,
                filterCategory === cat.id && styles.filterTextActive
              ]}>
                {cat.name} ({cat.count})
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Products List */}
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {filteredProducts.map((product) => {
          const totalStock = getTotalStock(product);
          const lowStock = isLowStock(product);

          return (
            <View key={product.id} style={styles.productCard}>
              <View style={styles.productHeader}>
                <View style={styles.productInfo}>
                  <Text style={styles.productName}>{product.name}</Text>
                  <Text style={styles.productBarcode}>🔖 {product.barcode}</Text>
                  <View style={styles.productTags}>
                    <View style={styles.categoryBadge}>
                      <Text style={styles.categoryText}>{product.category}</Text>
                    </View>
                    {lowStock && (
                      <View style={styles.lowStockBadge}>
                        <Text style={styles.lowStockText}>⚠️ Kam</Text>
                      </View>
                    )}
                  </View>
                </View>

                <View style={styles.productPrice}>
                  <Text style={styles.priceValue}>{product.price.toLocaleString()}</Text>
                  <Text style={styles.priceUnit}>so'm</Text>
                </View>
              </View>

              {/* Stock by Branch */}
              <View style={styles.stockSection}>
                <Text style={styles.stockTitle}>Qoldiq (Jami: {totalStock})</Text>
                <View style={styles.stockGrid}>
                  {Object.entries(product.stock).map(([branch, qty]) => (
                    <View 
                      key={branch}
                      style={[
                        styles.stockItem,
                        qty < 15 && styles.stockItemLow
                      ]}
                    >
                      <Text style={styles.stockBranch}>{branch}</Text>
                      <Text style={[
                        styles.stockQty,
                        qty < 15 && styles.stockQtyLow
                      ]}>
                        {qty}
                      </Text>
                    </View>
                  ))}
                </View>
              </View>

              {/* Action Buttons */}
              <View style={styles.actionButtons}>
                <TouchableOpacity 
                  style={[styles.actionButton, styles.stockButton]}
                  onPress={() => {
                    setSelectedProduct(product);
                    setShowStockModal(true);
                  }}
                >
                  <Text style={styles.actionButtonText}>📦 Qoldiq</Text>
                </TouchableOpacity>

                <TouchableOpacity 
                  style={[styles.actionButton, styles.editButton]}
                  onPress={() => handleEdit(product)}
                >
                  <Text style={styles.actionButtonText}>✏️ Tahrirlash</Text>
                </TouchableOpacity>
                
                <TouchableOpacity 
                  style={[styles.actionButton, styles.deleteButton]}
                  onPress={() => handleDelete(product)}
                >
                  <Text style={styles.actionButtonText}>🗑️</Text>
                </TouchableOpacity>
              </View>
            </View>
          );
        })}

        {filteredProducts.length === 0 && (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>📦</Text>
            <Text style={styles.emptyText}>Mahsulotlar topilmadi</Text>
          </View>
        )}

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Add/Edit Product Modal */}
      <Modal
        visible={showAddModal}
        animationType="slide"
        transparent={true}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {editingProduct ? 'Tahrirlash' : 'Yangi Mahsulot'}
              </Text>
              <TouchableOpacity onPress={() => {
                setShowAddModal(false);
                setEditingProduct(null);
              }}>
                <Text style={styles.modalClose}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalForm}>
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Nomi *</Text>
                <TextInput
                  style={styles.formInput}
                  placeholder="M1 qisqich"
                  value={newProduct.name}
                  onChangeText={(text) => setNewProduct({...newProduct, name: text})}
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Barcode *</Text>
                <TextInput
                  style={styles.formInput}
                  placeholder="4870001234567"
                  value={newProduct.barcode}
                  onChangeText={(text) => setNewProduct({...newProduct, barcode: text})}
                  keyboardType="numeric"
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Narx (so'm) *</Text>
                <TextInput
                  style={styles.formInput}
                  placeholder="15000"
                  value={newProduct.price}
                  onChangeText={(text) => setNewProduct({...newProduct, price: text})}
                  keyboardType="numeric"
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Kategoriya</Text>
                <View style={styles.categorySelector}>
                  {['Qisqichlar', 'Asboblar', 'Qismlar'].map((cat) => (
                    <TouchableOpacity
                      key={cat}
                      style={[
                        styles.categoryOption,
                        newProduct.category === cat && styles.categoryOptionActive
                      ]}
                      onPress={() => setNewProduct({...newProduct, category: cat})}
                    >
                      <Text style={[
                        styles.categoryOptionText,
                        newProduct.category === cat && styles.categoryOptionTextActive
                      ]}>
                        {cat}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            </ScrollView>

            <TouchableOpacity 
              style={styles.saveButton}
              onPress={handleSaveProduct}
            >
              <Text style={styles.saveButtonText}>
                {editingProduct ? 'Saqlash' : 'Qo\'shish'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Stock Management Modal */}
      <Modal
        visible={showStockModal}
        animationType="slide"
        transparent={true}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                Qoldiq Boshqaruvi
              </Text>
              <TouchableOpacity onPress={() => setShowStockModal(false)}>
                <Text style={styles.modalClose}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalForm}>
              {selectedProduct && (
                <>
                  <View style={styles.productPreview}>
                    <Text style={styles.previewName}>{selectedProduct.name}</Text>
                    <Text style={styles.previewBarcode}>{selectedProduct.barcode}</Text>
                  </View>

                  {Object.entries(selectedProduct.stock).map(([branch, qty]) => (
                    <View key={branch} style={styles.stockEditItem}>
                      <Text style={styles.stockEditBranch}>{branch}</Text>
                      <View style={styles.stockEditControls}>
                        <TouchableOpacity 
                          style={styles.stockEditButton}
                          onPress={() => {
                            const updated = { ...selectedProduct };
                            updated.stock[branch] = Math.max(0, qty - 10);
                            setSelectedProduct(updated);
                          }}
                        >
                          <Text style={styles.stockEditButtonText}>-10</Text>
                        </TouchableOpacity>
                        
                        <TextInput
                          style={styles.stockEditInput}
                          value={qty.toString()}
                          onChangeText={(text) => {
                            const updated = { ...selectedProduct };
                            updated.stock[branch] = parseInt(text) || 0;
                            setSelectedProduct(updated);
                          }}
                          keyboardType="numeric"
                        />
                        
                        <TouchableOpacity 
                          style={styles.stockEditButton}
                          onPress={() => {
                            const updated = { ...selectedProduct };
                            updated.stock[branch] = qty + 10;
                            setSelectedProduct(updated);
                          }}
                        >
                          <Text style={styles.stockEditButtonText}>+10</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  ))}
                </>
              )}
            </ScrollView>

            <TouchableOpacity 
              style={styles.saveButton}
              onPress={() => {
                onSave(selectedProduct);
                setShowStockModal(false);
              }}
            >
              <Text style={styles.saveButtonText}>Saqlash</Text>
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
  statsBar: {
    flexDirection: 'row',
    backgroundColor: 'white',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#9CA3AF',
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
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
  },
  filterButtonActive: {
    backgroundColor: '#0052CC',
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
  productCard: {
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
  productHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  productInfo: {
    flex: 1,
  },
  productName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 4,
  },
  productBarcode: {
    fontSize: 13,
    color: '#6B7280',
    marginBottom: 8,
  },
  productTags: {
    flexDirection: 'row',
    gap: 8,
  },
  categoryBadge: {
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  categoryText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#0052CC',
  },
  lowStockBadge: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  lowStockText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#92400E',
  },
  productPrice: {
    alignItems: 'flex-end',
  },
  priceValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#0052CC',
  },
  priceUnit: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  stockSection: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },
  stockTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  stockGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  stockItem: {
    backgroundColor: 'white',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  stockItemLow: {
    borderColor: '#FCA5A5',
    backgroundColor: '#FEE2E2',
  },
  stockBranch: {
    fontSize: 11,
    color: '#6B7280',
    marginBottom: 2,
  },
  stockQty: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  stockQtyLow: {
    color: '#DC2626',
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
  stockButton: {
    backgroundColor: '#F3E8FF',
  },
  editButton: {
    backgroundColor: '#EFF6FF',
  },
  deleteButton: {
    backgroundColor: '#FEE2E2',
    flex: 0.5,
  },
  actionButtonText: {
    fontSize: 13,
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
  categorySelector: {
    flexDirection: 'row',
    gap: 8,
  },
  categoryOption: {
    flex: 1,
    backgroundColor: '#F9FAFB',
    borderWidth: 2,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  categoryOptionActive: {
    borderColor: '#0052CC',
    backgroundColor: '#EFF6FF',
  },
  categoryOptionText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6B7280',
  },
  categoryOptionTextActive: {
    color: '#0052CC',
  },
  productPreview: {
    backgroundColor: '#F9FAFB',
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
  },
  previewName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 4,
  },
  previewBarcode: {
    fontSize: 14,
    color: '#6B7280',
  },
  stockEditItem: {
    marginBottom: 16,
  },
  stockEditBranch: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  stockEditControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  stockEditButton: {
    backgroundColor: '#0052CC',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
  },
  stockEditButtonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 14,
  },
  stockEditInput: {
    flex: 1,
    backgroundColor: '#F9FAFB',
    borderWidth: 2,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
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

export default ProductsManagement;