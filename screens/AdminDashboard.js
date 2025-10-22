// screens/AdminDashboard.js
import { useState } from 'react';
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

const AdminDashboard = ({ 
  currentUser,
  allBranchesData,
  employees,
  products,
  onLogout,
  onNavigate
}) => {
  const [selectedPeriod, setSelectedPeriod] = useState('today');

  // Calculate total stats
  const totalSales = allBranchesData.reduce((sum, b) => sum + b.todaySales, 0);
  const totalSalesCount = allBranchesData.reduce((sum, b) => sum + b.todayCount, 0);
  const totalProducts = products.length;
  const totalEmployees = employees.length;
  const lowStockCount = products.filter(p => 
    Object.values(p.stock).some(qty => qty < 15)
  ).length;

  const menuItems = [
    { id: 'branches', title: 'Filiallar', icon: '🏢', count: allBranchesData.length, color: '#EFF6FF' },
    { id: 'employees', title: 'Xodimlar', icon: '👥', count: totalEmployees, color: '#D1FAE5' },
    { id: 'products', title: 'Mahsulotlar', icon: '📦', count: totalProducts, color: '#FEF3C7' },
    { id: 'reports', title: 'Hisobotlar', icon: '📊', count: '', color: '#F3E8FF' },
  ];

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
            <Text style={styles.headerTitle}>UDDA Admin</Text>
            <Text style={styles.headerSubtitle}>{currentUser?.name}</Text>
          </View>
        </View>
        
        <TouchableOpacity style={styles.logoutButton} onPress={onLogout}>
          <Text style={styles.logoutText}>Chiqish</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Period Selector */}
        <View style={styles.periodSelector}>
          {['today', 'week', 'month'].map((period) => (
            <TouchableOpacity
              key={period}
              style={[
                styles.periodButton,
                selectedPeriod === period && styles.periodButtonActive
              ]}
              onPress={() => setSelectedPeriod(period)}
            >
              <Text style={[
                styles.periodText,
                selectedPeriod === period && styles.periodTextActive
              ]}>
                {period === 'today' && 'Bugun'}
                {period === 'week' && 'Hafta'}
                {period === 'month' && 'Oy'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Overall Stats */}
        <View style={styles.statsGrid}>
          <View style={[styles.statCard, { backgroundColor: '#0052CC' }]}>
            <Text style={styles.statIcon}>💰</Text>
            <Text style={styles.statLabel}>Umumiy Sotuv</Text>
            <Text style={styles.statValue}>{totalSales.toLocaleString()}</Text>
            <Text style={styles.statUnit}>so'm</Text>
          </View>

          <View style={[styles.statCard, { backgroundColor: '#059669' }]}>
            <Text style={styles.statIcon}>📈</Text>
            <Text style={styles.statLabel}>Sotuvlar Soni</Text>
            <Text style={styles.statValue}>{totalSalesCount}</Text>
            <Text style={styles.statUnit}>ta</Text>
          </View>
        </View>

        {/* Alert Cards */}
        <View style={styles.alertsRow}>
          <TouchableOpacity 
            style={[styles.alertCard, { backgroundColor: '#FEF3C7' }]}
            onPress={() => onNavigate('products')}
          >
            <Text style={styles.alertIcon}>⚠️</Text>
            <Text style={styles.alertNumber}>{lowStockCount}</Text>
            <Text style={styles.alertText}>Kam qolgan</Text>
          </TouchableOpacity>

          <View style={[styles.alertCard, { backgroundColor: '#E0E7FF' }]}>
            <Text style={styles.alertIcon}>👥</Text>
            <Text style={styles.alertNumber}>{totalEmployees}</Text>
            <Text style={styles.alertText}>Xodimlar</Text>
          </View>

          <View style={[styles.alertCard, { backgroundColor: '#FECACA' }]}>
            <Text style={styles.alertIcon}>⏰</Text>
            <Text style={styles.alertNumber}>3</Text>
            <Text style={styles.alertText}>Pending</Text>
          </View>
        </View>

        {/* Menu Grid */}
        <View style={styles.menuSection}>
          <Text style={styles.sectionTitle}>Boshqaruv</Text>
          <View style={styles.menuGrid}>
            {menuItems.map((item) => (
              <TouchableOpacity
                key={item.id}
                style={[styles.menuCard, { backgroundColor: item.color }]}
                onPress={() => onNavigate(item.id)}
              >
                <Text style={styles.menuIcon}>{item.icon}</Text>
                <Text style={styles.menuTitle}>{item.title}</Text>
                {item.count !== '' && (
                  <View style={styles.menuBadge}>
                    <Text style={styles.menuBadgeText}>{item.count}</Text>
                  </View>
                )}
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Branches Performance */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Filiallar Samaradorligi</Text>
            <TouchableOpacity onPress={() => onNavigate('branches')}>
              <Text style={styles.seeAll}>Barchasi →</Text>
            </TouchableOpacity>
          </View>

          {allBranchesData.map((branch) => (
            <View key={branch.id} style={styles.branchCard}>
              <View style={styles.branchHeader}>
                <View>
                  <Text style={styles.branchName}>{branch.name}</Text>
                  <Text style={styles.branchAddress}>{branch.address}</Text>
                </View>
                <View style={styles.branchRating}>
                  <Text style={styles.branchRatingText}>⭐ {branch.rating || '4.5'}</Text>
                </View>
              </View>

              <View style={styles.branchStats}>
                <View style={styles.branchStat}>
                  <Text style={styles.branchStatLabel}>Sotuv</Text>
                  <Text style={styles.branchStatValue}>
                    {branch.todaySales.toLocaleString()} so'm
                  </Text>
                </View>
                <View style={styles.branchStat}>
                  <Text style={styles.branchStatLabel}>Soni</Text>
                  <Text style={styles.branchStatValue}>{branch.todayCount} ta</Text>
                </View>
                <View style={styles.branchStat}>
                  <Text style={styles.branchStatLabel}>Xodimlar</Text>
                  <Text style={styles.branchStatValue}>{branch.employeeCount} ta</Text>
                </View>
              </View>

              <View style={styles.branchProgress}>
                <View style={styles.progressBar}>
                  <View 
                    style={[
                      styles.progressFill, 
                      { width: `${Math.min((branch.todaySales / 5000000) * 100, 100)}%` }
                    ]} 
                  />
                </View>
                <Text style={styles.progressText}>
                  Maqsad: 5,000,000 so'm
                </Text>
              </View>
            </View>
          ))}
        </View>

        {/* Top Employees */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>🏆 Top Xodimlar</Text>
            <TouchableOpacity onPress={() => onNavigate('employees')}>
              <Text style={styles.seeAll}>Barchasi →</Text>
            </TouchableOpacity>
          </View>

          {employees.slice(0, 5).map((emp, index) => (
            <View key={emp.id} style={styles.employeeCard}>
              <View style={styles.employeeRank}>
                <Text style={styles.employeeRankText}>{index + 1}</Text>
              </View>
              <View style={styles.employeeInfo}>
                <Text style={styles.employeeName}>{emp.name}</Text>
                <Text style={styles.employeeBranch}>{emp.branch}</Text>
              </View>
              <View style={styles.employeeStats}>
                <Text style={styles.employeeSales}>
                  {emp.sales ? emp.sales.toLocaleString() : '0'} so'm
                </Text>
                <Text style={styles.employeeCount}>
                  {emp.salesCount || 0} ta sotuv
                </Text>
              </View>
            </View>
          ))}
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Tez Harakatlar</Text>
          <View style={styles.quickActionsGrid}>
            <TouchableOpacity 
              style={styles.quickActionCard}
              onPress={() => onNavigate('add-employee')}
            >
              <Text style={styles.quickActionIcon}>➕👤</Text>
              <Text style={styles.quickActionText}>Xodim Qo'shish</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.quickActionCard}
              onPress={() => onNavigate('add-product')}
            >
              <Text style={styles.quickActionIcon}>➕📦</Text>
              <Text style={styles.quickActionText}>Mahsulot Qo'shish</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.quickActionCard}
              onPress={() => onNavigate('add-branch')}
            >
              <Text style={styles.quickActionIcon}>➕🏢</Text>
              <Text style={styles.quickActionText}>Filial Qo'shish</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.quickActionCard}
              onPress={() => onNavigate('reports')}
            >
              <Text style={styles.quickActionIcon}>📊</Text>
              <Text style={styles.quickActionText}>Hisobotlar</Text>
            </TouchableOpacity>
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
  periodSelector: {
    flexDirection: 'row',
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 4,
    marginTop: 16,
    marginBottom: 16,
  },
  periodButton: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 8,
  },
  periodButtonActive: {
    backgroundColor: '#0052CC',
  },
  periodText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
  },
  periodTextActive: {
    color: 'white',
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  statCard: {
    flex: 1,
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
  },
  statIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  statLabel: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.8)',
    marginBottom: 4,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 2,
  },
  statUnit: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.7)',
  },
  alertsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  alertCard: {
    flex: 1,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  alertIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  alertNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 4,
  },
  alertText: {
    fontSize: 12,
    color: '#6B7280',
  },
  menuSection: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 12,
  },
  menuGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  menuCard: {
    width: '48%',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    position: 'relative',
  },
  menuIcon: {
    fontSize: 40,
    marginBottom: 12,
  },
  menuTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
  },
  menuBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: 'rgba(0,0,0,0.1)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
  },
  menuBadgeText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  section: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  seeAll: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0052CC',
  },
  branchCard: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  branchHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  branchName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 4,
  },
  branchAddress: {
    fontSize: 12,
    color: '#6B7280',
  },
  branchRating: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  branchRatingText: {
    fontSize: 14,
    fontWeight: '600',
  },
  branchStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  branchStat: {
    flex: 1,
  },
  branchStatLabel: {
    fontSize: 11,
    color: '#9CA3AF',
    marginBottom: 4,
  },
  branchStatValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  branchProgress: {
    marginTop: 8,
  },
  progressBar: {
    height: 8,
    backgroundColor: '#E5E7EB',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 4,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#0052CC',
    borderRadius: 4,
  },
  progressText: {
    fontSize: 11,
    color: '#6B7280',
  },
  employeeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
  },
  employeeRank: {
    width: 36,
    height: 36,
    backgroundColor: '#0052CC',
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  employeeRankText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: 'white',
  },
  employeeInfo: {
    flex: 1,
  },
  employeeName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 2,
  },
  employeeBranch: {
    fontSize: 12,
    color: '#6B7280',
  },
  employeeStats: {
    alignItems: 'flex-end',
  },
  employeeSales: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#059669',
    marginBottom: 2,
  },
  employeeCount: {
    fontSize: 11,
    color: '#9CA3AF',
  },
  quickActionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  quickActionCard: {
    width: '48%',
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#E5E7EB',
  },
  quickActionIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  quickActionText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#374151',
    textAlign: 'center',
  },
});

export default AdminDashboard;