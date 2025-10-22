// screens/DashboardScreen.js
import {
    Image,
    SafeAreaView,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

const DashboardScreen = ({ 
  currentUser, 
  selectedBranch,
  setSelectedBranch,
  todaySales,
  todayCount,
  products,
  branches,
  onLogout,
  onNewSale,
  onSettings 
}) => {
  
  const averageCheck = Math.round(todaySales / todayCount);
  const lowStockProducts = products.filter(p => p.stock[selectedBranch] < 15);
  
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.logoBox}>
            <Image 
              source={require('../assets/images/udda-logo.png')} 
              style={styles.logo}
              resizeMode="contain"
            />
          </View>
          <View>
            <Text style={styles.headerTitle}>UDDA</Text>
            <Text style={styles.headerSubtitle}>{currentUser?.name}</Text>
          </View>
        </View>
        
        <TouchableOpacity style={styles.logoutButton} onPress={onLogout}>
          <Text style={styles.logoutText}>Chiqish</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Branch Selector */}
        <View style={styles.branchSelector}>
          <Text style={styles.branchLabel}>Filial:</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {branches.map((branch) => (
              <TouchableOpacity
                key={branch}
                style={[
                  styles.branchButton,
                  selectedBranch === branch && styles.branchButtonActive
                ]}
                onPress={() => setSelectedBranch(branch)}
              >
                <Text style={[
                  styles.branchButtonText,
                  selectedBranch === branch && styles.branchButtonTextActive
                ]}>
                  {branch}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Stats Cards */}
        <View style={styles.statsContainer}>
          <View style={[styles.statCard, styles.statCardBlue]}>
            <View style={styles.statIcon}>
              <Text style={styles.statIconText}>💰</Text>
            </View>
            <Text style={styles.statLabel}>Bugungi Sotuv</Text>
            <Text style={styles.statValue}>
              {todaySales.toLocaleString()}
            </Text>
            <Text style={styles.statUnit}>so'm</Text>
          </View>

          <View style={[styles.statCard, styles.statCardGreen]}>
            <View style={styles.statIcon}>
              <Text style={styles.statIconText}>📊</Text>
            </View>
            <Text style={styles.statLabel}>Sotuv Soni</Text>
            <Text style={styles.statValue}>{todayCount}</Text>
            <Text style={styles.statUnit}>ta</Text>
          </View>
        </View>

        <View style={styles.statsContainer}>
          <View style={[styles.statCard, styles.statCardPurple]}>
            <View style={styles.statIcon}>
              <Text style={styles.statIconText}>💳</Text>
            </View>
            <Text style={styles.statLabel}>O'rtacha Chek</Text>
            <Text style={styles.statValue}>
              {averageCheck.toLocaleString()}
            </Text>
            <Text style={styles.statUnit}>so'm</Text>
          </View>

          <View style={[styles.statCard, styles.statCardOrange]}>
            <View style={styles.statIcon}>
              <Text style={styles.statIconText}>⚠️</Text>
            </View>
            <Text style={styles.statLabel}>Kam Qolgan</Text>
            <Text style={styles.statValue}>{lowStockProducts.length}</Text>
            <Text style={styles.statUnit}>mahsulot</Text>
          </View>
        </View>

        {/* New Sale Button */}
        <TouchableOpacity 
          style={styles.newSaleButton}
          onPress={onNewSale}
          activeOpacity={0.8}
        >
          <View style={styles.newSaleIcon}>
            <Text style={styles.newSaleIconText}>🛒</Text>
          </View>
          <View style={styles.newSaleContent}>
            <Text style={styles.newSaleTitle}>Yangi Sotuv</Text>
            <Text style={styles.newSaleSubtitle}>Mahsulot sotish uchun bosing</Text>
          </View>
          <Text style={styles.newSaleArrow}>→</Text>
        </TouchableOpacity>

        {/* Quick Actions */}
        <View style={styles.quickActions}>
          <TouchableOpacity style={styles.quickActionButton}>
            <Text style={styles.quickActionIcon}>📦</Text>
            <Text style={styles.quickActionText}>Mahsulotlar</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.quickActionButton}>
            <Text style={styles.quickActionIcon}>📝</Text>
            <Text style={styles.quickActionText}>Hisobotlar</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.quickActionButton}
            onPress={onSettings}
          >
            <Text style={styles.quickActionIcon}>⚙️</Text>
            <Text style={styles.quickActionText}>Sozlamalar</Text>
          </TouchableOpacity>
        </View>

        {/* Low Stock Products */}
        {lowStockProducts.length > 0 && (
          <View style={styles.lowStockSection}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>⚠️ Kam Qolgan Mahsulotlar</Text>
              <Text style={styles.sectionBadge}>{lowStockProducts.length}</Text>
            </View>
            
            {lowStockProducts.map((product) => (
              <View key={product.id} style={styles.productItem}>
                <View style={styles.productInfo}>
                  <Text style={styles.productName}>{product.name}</Text>
                  <Text style={styles.productCategory}>{product.category}</Text>
                </View>
                <View style={styles.productStock}>
                  <Text style={styles.productStockNumber}>
                    {product.stock[selectedBranch]}
                  </Text>
                  <Text style={styles.productStockUnit}>dona</Text>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Recent Sales */}
        <View style={styles.recentSection}>
          <Text style={styles.sectionTitle}>📈 So'nggi Sotuvlar</Text>
          <View style={styles.recentItem}>
            <View style={styles.recentIcon}>
              <Text>💵</Text>
            </View>
            <View style={styles.recentInfo}>
              <Text style={styles.recentTitle}>Naqd to'lov</Text>
              <Text style={styles.recentTime}>5 daqiqa oldin</Text>
            </View>
            <Text style={styles.recentAmount}>85,000 so'm</Text>
          </View>
          
          <View style={styles.recentItem}>
            <View style={styles.recentIcon}>
              <Text>💳</Text>
            </View>
            <View style={styles.recentInfo}>
              <Text style={styles.recentTitle}>Plastik to'lov</Text>
              <Text style={styles.recentTime}>12 daqiqa oldin</Text>
            </View>
            <Text style={styles.recentAmount}>156,000 so'm</Text>
          </View>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>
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
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'white',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logoBox: {
    width: 50,
    height: 50,
    backgroundColor: '#0052CC',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    padding: 6,
  },
  logo: {
    width: '100%',
    height: '100%',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#6B7280',
  },
  logoutButton: {
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  logoutText: {
    color: '#DC2626',
    fontWeight: '600',
    fontSize: 14,
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
  },
  branchSelector: {
    marginTop: 16,
    marginBottom: 16,
  },
  branchLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  branchButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: 'white',
    borderRadius: 12,
    marginRight: 8,
    borderWidth: 2,
    borderColor: '#E5E7EB',
  },
  branchButtonActive: {
    backgroundColor: '#0052CC',
    borderColor: '#0052CC',
  },
  branchButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
  },
  branchButtonTextActive: {
    color: 'white',
  },
  statsContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  statCardBlue: {
    backgroundColor: '#EFF6FF',
  },
  statCardGreen: {
    backgroundColor: '#D1FAE5',
  },
  statCardPurple: {
    backgroundColor: '#F3E8FF',
  },
  statCardOrange: {
    backgroundColor: '#FEF3C7',
  },
  statIcon: {
    width: 40,
    height: 40,
    backgroundColor: 'rgba(255,255,255,0.5)',
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  statIconText: {
    fontSize: 20,
  },
  statLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 4,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 2,
  },
  statUnit: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  newSaleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0052CC',
    borderRadius: 16,
    padding: 20,
    marginVertical: 16,
    shadowColor: '#0052CC',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  newSaleIcon: {
    width: 50,
    height: 50,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  newSaleIconText: {
    fontSize: 24,
  },
  newSaleContent: {
    flex: 1,
  },
  newSaleTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 4,
  },
  newSaleSubtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
  },
  newSaleArrow: {
    fontSize: 24,
    color: 'white',
  },
  quickActions: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  quickActionButton: {
    flex: 1,
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  quickActionIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  quickActionText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#374151',
  },
  lowStockSection: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  sectionBadge: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    fontSize: 14,
    fontWeight: 'bold',
    color: '#92400E',
  },
  productItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  productInfo: {
    flex: 1,
  },
  productName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 2,
  },
  productCategory: {
    fontSize: 14,
    color: '#6B7280',
  },
  productStock: {
    alignItems: 'flex-end',
  },
  productStockNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#F59E0B',
  },
  productStockUnit: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  recentSection: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  recentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  recentIcon: {
    width: 40,
    height: 40,
    backgroundColor: '#F3F4F6',
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  recentInfo: {
    flex: 1,
  },
  recentTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 2,
  },
  recentTime: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  recentAmount: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0052CC',
  },
});

export default DashboardScreen;