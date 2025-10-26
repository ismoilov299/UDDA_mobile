import React, { useState } from 'react';
import {
    Alert,
    Animated,
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';

export default function DebtsScreen({ 
  debts,
  onBack,
  onAddPayment,
  branches,
  employees
}) {
  const [selectedDebt, setSelectedDebt] = useState(null);
  const [paymentAmount, setPaymentAmount] = useState('');
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [fadeAnim] = useState(new Animated.Value(0));

  React.useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 1000,
      useNativeDriver: true
    }).start();
  }, []);

  const handlePayment = () => {
    const amount = parseInt(paymentAmount);
    if (isNaN(amount) || amount <= 0) {
      Alert.alert('Xatolik', 'To\'g\'ri summa kiriting');
      return;
    }
    if (amount > selectedDebt.remainingAmount) {
      Alert.alert('Xatolik', 'To\'lov summasi qolgan summadan ko\'p bo\'lishi mumkin emas');
      return;
    }
    onAddPayment(selectedDebt.id, amount);
    setShowPaymentModal(false);
    setPaymentAmount('');
    setSelectedDebt(null);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active':
        return '#10B981';
      case 'paid':
        return '#6B7280';
      case 'overdue':
        return '#EF4444';
      default:
        return '#6B7280';
    }
  };

  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('uz-UZ', options);
  };

  const formatCurrency = (amount) => {
    return amount.toString().replace(/\\B(?=(\\d{3})+(?!\\d))/g, " ");
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backButton}>
          <Text style={styles.backButtonText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Qarzlar</Text>
      </View>

      {/* Statistics */}
      <Animated.View 
        style={[
          styles.statsContainer,
          { opacity: fadeAnim }
        ]}
      >
        <View style={styles.statCard}>
          <Text style={styles.statTitle}>Jami qarzlar</Text>
          <Text style={styles.statValue}>
            {formatCurrency(debts.reduce((sum, d) => sum + d.totalAmount, 0))} so'm
          </Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statTitle}>Qolgan qarzlar</Text>
          <Text style={styles.statValue}>
            {formatCurrency(debts.reduce((sum, d) => sum + d.remainingAmount, 0))} so'm
          </Text>
        </View>
      </Animated.View>

      {/* Debts List */}
      <ScrollView style={styles.scrollView}>
        {debts.map((debt) => (
          <Animated.View 
            key={debt.id}
            style={[
              styles.debtCard,
              { opacity: fadeAnim }
            ]}
          >
            <View style={styles.debtHeader}>
              <Text style={styles.customerName}>{debt.customerName}</Text>
              <View style={[
                styles.statusBadge,
                { backgroundColor: getStatusColor(debt.status) }
              ]}>
                <Text style={styles.statusText}>
                  {debt.status === 'active' ? 'Aktiv' : 
                   debt.status === 'paid' ? 'To\'langan' : 'Muddati o\'tgan'}
                </Text>
              </View>
            </View>

            <View style={styles.debtDetails}>
              <Text style={styles.detailText}>📞 {debt.phone}</Text>
              <Text style={styles.detailText}>🏪 {debt.branch}</Text>
              <Text style={styles.detailText}>👤 {debt.seller.name}</Text>
              <Text style={styles.detailText}>
                📅 Berilgan sana: {formatDate(debt.givenDate)}
              </Text>
              <Text style={styles.detailText}>
                ⏰ Qaytarish sanasi: {formatDate(debt.dueDate)}
              </Text>
            </View>

            <View style={styles.productsContainer}>
              <Text style={styles.sectionTitle}>Mahsulotlar:</Text>
              {debt.productsList.map((product, index) => (
                <Text key={index} style={styles.productText}>
                  • {product.name} x{product.quantity} = {formatCurrency(product.price * product.quantity)} so'm
                </Text>
              ))}
            </View>

            <View style={styles.amountContainer}>
              <View style={styles.amountRow}>
                <Text style={styles.amountLabel}>Umumiy summa:</Text>
                <Text style={styles.amountValue}>
                  {formatCurrency(debt.totalAmount)} so'm
                </Text>
              </View>
              <View style={styles.amountRow}>
                <Text style={styles.amountLabel}>Qolgan summa:</Text>
                <Text style={[
                  styles.amountValue,
                  { color: getStatusColor(debt.status) }
                ]}>
                  {formatCurrency(debt.remainingAmount)} so'm
                </Text>
              </View>
            </View>

            {debt.status !== 'paid' && (
              <TouchableOpacity 
                style={styles.paymentButton}
                onPress={() => {
                  setSelectedDebt(debt);
                  setShowPaymentModal(true);
                }}
              >
                <Text style={styles.paymentButtonText}>To'lov qilish</Text>
              </TouchableOpacity>
            )}

            {debt.payments.length > 0 && (
              <View style={styles.paymentsContainer}>
                <Text style={styles.sectionTitle}>To'lovlar tarixi:</Text>
                {debt.payments.map((payment, index) => (
                  <Text key={index} style={styles.paymentText}>
                    {formatDate(payment.date)}: {formatCurrency(payment.amount)} so'm
                  </Text>
                ))}
              </View>
            )}
          </Animated.View>
        ))}
      </ScrollView>

      {/* Payment Modal */}
      <Modal
        visible={showPaymentModal}
        transparent={true}
        animationType="slide"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>To'lov qilish</Text>
            <Text style={styles.modalSubtitle}>
              Qolgan summa: {selectedDebt ? formatCurrency(selectedDebt.remainingAmount) : 0} so'm
            </Text>

            <TextInput
              style={styles.paymentInput}
              placeholder="To'lov summasini kiriting"
              keyboardType="numeric"
              value={paymentAmount}
              onChangeText={setPaymentAmount}
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity 
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => {
                  setShowPaymentModal(false);
                  setPaymentAmount('');
                  setSelectedDebt(null);
                }}
              >
                <Text style={styles.cancelButtonText}>Bekor qilish</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.modalButton, styles.confirmButton]}
                onPress={handlePayment}
              >
                <Text style={styles.confirmButtonText}>To'lash</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F4F6',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  backButton: {
    padding: 8,
  },
  backButtonText: {
    fontSize: 24,
    color: '#374151',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
    marginLeft: 8,
  },
  statsContainer: {
    flexDirection: 'row',
    padding: 16,
    backgroundColor: 'white',
    marginBottom: 8,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 4,
  },
  statTitle: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 4,
  },
  statValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  scrollView: {
    flex: 1,
    padding: 16,
  },
  debtCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  debtHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  customerName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    color: 'white',
  },
  debtDetails: {
    marginBottom: 12,
  },
  detailText: {
    fontSize: 14,
    color: '#4B5563',
    marginBottom: 4,
  },
  productsContainer: {
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  productText: {
    fontSize: 14,
    color: '#4B5563',
    marginLeft: 8,
    marginBottom: 4,
  },
  amountContainer: {
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  amountRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  amountLabel: {
    fontSize: 14,
    color: '#6B7280',
  },
  amountValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
  },
  paymentButton: {
    backgroundColor: '#10B981',
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
  },
  paymentButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  paymentsContainer: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  paymentText: {
    fontSize: 14,
    color: '#4B5563',
    marginLeft: 8,
    marginBottom: 4,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    padding: 24,
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 24,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 8,
  },
  modalSubtitle: {
    fontSize: 16,
    color: '#4B5563',
    marginBottom: 16,
  },
  paymentInput: {
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    marginBottom: 16,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  modalButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginLeft: 8,
  },
  cancelButton: {
    backgroundColor: '#F3F4F6',
  },
  confirmButton: {
    backgroundColor: '#10B981',
  },
  cancelButtonText: {
    color: '#374151',
    fontSize: 14,
    fontWeight: '600',
  },
  confirmButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
});