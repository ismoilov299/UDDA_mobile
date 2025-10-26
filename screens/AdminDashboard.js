// screens/AdminDashboard.js
// YANGILANGAN VERSIYA - Period Filtering + Warehouse Menu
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
  debts,
  selectedPeriod,
  onPeriodChange,
  periodData,
  onLogout,
  onNavigate
}) => {
  // Calculate stats from periodData
  const totalSales = periodData.sales;
  const totalSalesCount = periodData.count;
  const totalProducts = products.length;
  const totalEmployees = employees.length;
  const lowStockCount = products.filter(p => 
    Object.values(p.stock).some(qty => qty < 15)
  ).length;

  // Calculate debts statistics
  const totalDebts = debts?.length || 0;
  const activeDebtsCount = debts?.filter(d => d.status === 'active').length || 0;
  const totalDebtsAmount = debts?.reduce((sum, d) => sum + d.remainingAmount, 0) || 0;

  // Sort employees by sales
  const topEmployees = [...employees]
    .sort((a, b) => (b.sales || 0) - (a.sales || 0))
    .slice(0, 5);

  // Calculate average check
  const averageCheck = totalSalesCount > 0 ? Math.round(totalSales / totalSalesCount) : 0;

  // Menu items with warehouse - YANGI!
  const menuItems = [
    { 
      id: 'employees', 
      title: 'Xodimlar', 
      subtitle: `${totalEmployees} xodim`,
      icon: '👥',
      gradient: ['#EFF6FF', '#DBEAFE'],
      iconColor: '#0052CC'
    },
    { 
      id: 'products', 
      title: 'Mahsulotlar', 
      subtitle: `${totalProducts} mahsulot`,
      icon: '📦',
      gradient: ['#D1FAE5', '#A7F3D0'],
      iconColor: '#059669'
    },
    { 
      id: 'branches', 
      title: 'Filiallar', 
      subtitle: `${allBranchesData.length} filial`,
      icon: '🏢',
      gradient: ['#FEF3C7', '#FDE68A'],
      iconColor: '#D97706'
    },
    { 
      id: 'debts', 
      title: 'Qarzlar', 
      subtitle: `${activeDebtsCount} aktiv qarz`,
      icon: '💰',
      gradient: ['#FEE2E2', '#FECACA'],
      iconColor: '#DC2626'
    },
    { 
      id: 'warehouse', 
      title: 'Ombor', 
      subtitle: 'Stock boshqaruvi',
      icon: '🏬',
      gradient: ['#FCE7F3', '#FBCFE8'],
      iconColor: '#BE185D'
    },
    { 
      id: 'reports', 
      title: 'Hisobotlar', 
      subtitle: 'Ko\'rish',
      icon: '📊',
      gradient: ['#F3E8FF', '#E9D5FF'],
      iconColor: '#7C3AED'
    },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      
      {/* HEADER */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <View style={styles.headerLeft}>
            <View style={styles.logoContainer}>
              <View style={styles.logoBox}>
                <Image 
                  source={require('../assets/images/udda-logo.png')} 
                  style={styles.logo}
                  resizeMode="contain"
                />
              </View>
              <View style={styles.logoTextContainer}>
                <Text style={styles.logoText}>UDDA</Text>
                <Text style={styles.logoSubtext}>Admin Panel</Text>
              </View>
            </View>
          </View>
          
          <View style={styles.headerRight}>
            <TouchableOpacity 
              style={styles.logoutButton} 
              onPress={onLogout}
              activeOpacity={0.8}
            >
              <Text style={styles.logoutIcon}>⎋</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      <ScrollView 
        style={styles.scrollView} 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* HERO SECTION */}
        <View style={styles.heroSection}>
          <View style={styles.welcomeCard}>
            <View style={styles.welcomeHeader}>
              <View style={styles.welcomeTextContainer}>
                <Text style={styles.welcomeTitle}>
                  Salom, {currentUser?.name?.split(' ')[0]}! 👋
                </Text>
                <Text style={styles.welcomeSubtitle}>
                  Biznesingizni boshqaring
                </Text>
              </View>
              <View style={styles.userBadge}>
                <Text style={styles.userBadgeIcon}>👤</Text>
              </View>
            </View>
          </View>

          {/* Period Selector - ISHLAYDI! */}
          <View style={styles.periodSelectorCard}>
            {['today', 'week', 'month'].map((period, index) => (
              <TouchableOpacity
                key={period}
                style={[
                  styles.periodButton,
                  selectedPeriod === period && styles.periodButtonActive,
                  index === 0 && styles.periodButtonFirst,
                  index === 2 && styles.periodButtonLast,
                ]}
                onPress={() => onPeriodChange(period)}
                activeOpacity={0.7}
              >
                <Text style={[
                  styles.periodText,
                  selectedPeriod === period && styles.periodTextActive
                ]}>
                  {period === 'today' && '📅 Bugun'}
                  {period === 'week' && '📆 Hafta'}
                  {period === 'month' && '🗓️ Oy'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* MAIN METRICS */}
        <View style={styles.metricsSection}>
          <Text style={styles.sectionTitle}>Asosiy Ko'rsatkichlar</Text>
          
          <View style={styles.mainMetricsGrid}>
            {/* Total Sales Card */}
            <View style={[styles.mainMetricCard, styles.metricCardPrimary]}>
              <View style={styles.metricHeader}>
                <View style={styles.metricIconContainer}>
                  <View style={styles.metricIconBox}>
                    <Text style={styles.metricIcon}>💰</Text>
                  </View>
                  <View style={styles.metricBadge}>
                    <Text style={styles.metricBadgeText}>↑ 12%</Text>
                  </View>
                </View>
              </View>
              <View style={styles.metricContent}>
                <Text style={styles.metricLabel}>Umumiy Sotuv</Text>
                <Text style={styles.metricValue}>
                  {(totalSales / 1000000).toFixed(1)}M
                </Text>
                <Text style={styles.metricUnit}>so'm</Text>
              </View>
              <View style={styles.metricFooter}>
                <Text style={styles.metricFooterText}>
                  {selectedPeriod === 'today' && `Bugun: ${totalSalesCount} ta`}
                  {selectedPeriod === 'week' && `Hafta: ${totalSalesCount} ta`}
                  {selectedPeriod === 'month' && `Oy: ${totalSalesCount} ta`}
                </Text>
              </View>
            </View>

            {/* Average Check Card */}
            <View style={[styles.mainMetricCard, styles.metricCardSecondary]}>
              <View style={styles.metricHeader}>
                <View style={styles.metricIconContainer}>
                  <View style={styles.metricIconBox}>
                    <Text style={styles.metricIcon}>📊</Text>
                  </View>
                  <View style={[styles.metricBadge, styles.metricBadgeSuccess]}>
                    <Text style={[styles.metricBadgeText, styles.metricBadgeTextSuccess]}>↑ 8%</Text>
                  </View>
                </View>
              </View>
              <View style={styles.metricContent}>
                <Text style={styles.metricLabel}>O'rtacha Chek</Text>
                <Text style={styles.metricValue}>
                  {(averageCheck / 1000).toFixed(0)}K
                </Text>
                <Text style={styles.metricUnit}>so'm</Text>
              </View>
              <View style={styles.metricFooter}>
                <Text style={styles.metricFooterText}>
                  Sotuvlar: {totalSalesCount} ta
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* QUICK STATS */}
        <View style={styles.quickStatsSection}>
          <View style={styles.quickStatsGrid}>
            <TouchableOpacity 
              style={[styles.quickStatCard, styles.quickStatWarning]}
              onPress={() => onNavigate('warehouse')}
              activeOpacity={0.8}
            >
              <View style={styles.quickStatIcon}>
                <Text style={styles.quickStatEmoji}>⚠️</Text>
              </View>
              <View style={styles.quickStatContent}>
                <Text style={styles.quickStatValue}>{lowStockCount}</Text>
                <Text style={styles.quickStatLabel}>Kam qolgan</Text>
              </View>
            </TouchableOpacity>

            <View style={[styles.quickStatCard, styles.quickStatInfo]}>
              <View style={styles.quickStatIcon}>
                <Text style={styles.quickStatEmoji}>👥</Text>
              </View>
              <View style={styles.quickStatContent}>
                <Text style={styles.quickStatValue}>{totalEmployees}</Text>
                <Text style={styles.quickStatLabel}>Xodimlar</Text>
              </View>
            </View>

            <View style={[styles.quickStatCard, styles.quickStatSuccess]}>
              <View style={styles.quickStatIcon}>
                <Text style={styles.quickStatEmoji}>📦</Text>
              </View>
              <View style={styles.quickStatContent}>
                <Text style={styles.quickStatValue}>{totalProducts}</Text>
                <Text style={styles.quickStatLabel}>Mahsulotlar</Text>
              </View>
            </View>
          </View>
        </View>

        {/* MENU GRID */}
        <View style={styles.menuSection}>
          <View style={styles.sectionHeaderContainer}>
            <Text style={styles.sectionTitle}>Tezkor Harakatlar</Text>
            <Text style={styles.sectionSubtitle}>Boshqaruv paneli</Text>
          </View>
          
          <View style={styles.menuGrid}>
            {menuItems.map((item, index) => (
              <TouchableOpacity
                key={item.id}
                style={styles.menuCard}
                onPress={() => onNavigate(item.id)}
                activeOpacity={0.8}
              >
                <View style={styles.menuCardContent}>
                  <View style={[styles.menuIconContainer, { backgroundColor: item.gradient[0] }]}>
                    <Text style={styles.menuCardIcon}>{item.icon}</Text>
                  </View>
                  <View style={styles.menuCardText}>
                    <Text style={styles.menuCardTitle}>{item.title}</Text>
                    <Text style={styles.menuCardSubtitle}>{item.subtitle}</Text>
                  </View>
                  <View style={styles.menuCardArrow}>
                    <Text style={styles.menuCardArrowIcon}>→</Text>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* BRANCHES PERFORMANCE */}
        <View style={styles.performanceSection}>
          <View style={styles.sectionHeaderContainer}>
            <View>
              <Text style={styles.sectionTitle}>Filiallar</Text>
              <Text style={styles.sectionSubtitle}>
                {selectedPeriod === 'today' && 'Bugungi natijalar'}
                {selectedPeriod === 'week' && 'Haftalik natijalar'}
                {selectedPeriod === 'month' && 'Oylik natijalar'}
              </Text>
            </View>
            <TouchableOpacity 
              style={styles.viewAllButton}
              onPress={() => onNavigate('branches')}
              activeOpacity={0.8}
            >
              <Text style={styles.viewAllText}>Barchasi</Text>
              <Text style={styles.viewAllArrow}>→</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.branchesContainer}>
            {allBranchesData.map((branch, index) => {
              // Get sales based on period
              let sales, count;
              if (selectedPeriod === 'today') {
                sales = branch.todaySales;
                count = branch.todayCount;
              } else if (selectedPeriod === 'week') {
                sales = branch.weekSales;
                count = branch.weekCount;
              } else {
                sales = branch.monthSales;
                count = branch.monthCount;
              }
              
              const progress = Math.min((sales / 5000000) * 100, 100);
              const isTop = index === 0;
              
              return (
                <TouchableOpacity 
                  key={branch.id} 
                  style={[styles.branchCard, isTop && styles.branchCardTop]}
                  activeOpacity={0.9}
                >
                  <View style={styles.branchCardHeader}>
                    <View style={styles.branchRankBadge}>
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

                  <View style={styles.branchMetrics}>
                    <View style={styles.branchMetricItem}>
                      <Text style={styles.branchMetricIcon}>💵</Text>
                      <View>
                        <Text style={styles.branchMetricValue}>
                          {(sales / 1000000).toFixed(1)}M
                        </Text>
                        <Text style={styles.branchMetricLabel}>Sotuv</Text>
                      </View>
                    </View>

                    <View style={styles.metricDivider} />

                    <View style={styles.branchMetricItem}>
                      <Text style={styles.branchMetricIcon}>📈</Text>
                      <View>
                        <Text style={styles.branchMetricValue}>{count}</Text>
                        <Text style={styles.branchMetricLabel}>Sotuvlar</Text>
                      </View>
                    </View>

                    <View style={styles.metricDivider} />

                    <View style={styles.branchMetricItem}>
                      <Text style={styles.branchMetricIcon}>👥</Text>
                      <View>
                        <Text style={styles.branchMetricValue}>{branch.employeeCount}</Text>
                        <Text style={styles.branchMetricLabel}>Xodimlar</Text>
                      </View>
                    </View>
                  </View>

                  <View style={styles.branchProgressSection}>
                    <View style={styles.progressContainer}>
                      <View style={styles.progressBar}>
                        <View 
                          style={[
                            styles.progressFill, 
                            { width: `${progress}%` },
                            isTop && styles.progressFillTop
                          ]} 
                        />
                      </View>
                      <Text style={styles.progressPercentage}>{progress.toFixed(0)}%</Text>
                    </View>
                    <Text style={styles.progressLabel}>Maqsad: 5M so'm</Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* TOP EMPLOYEES */}
        <View style={styles.employeesSection}>
          <View style={styles.sectionHeaderContainer}>
            <View>
              <Text style={styles.sectionTitle}>🏆 Top Xodimlar</Text>
              <Text style={styles.sectionSubtitle}>Eng yaxshi natijalar</Text>
            </View>
            <TouchableOpacity 
              style={styles.viewAllButton}
              onPress={() => onNavigate('employees')}
              activeOpacity={0.8}
            >
              <Text style={styles.viewAllText}>Barchasi</Text>
              <Text style={styles.viewAllArrow}>→</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.employeesList}>
            {topEmployees.map((emp, index) => {
              const medals = ['🥇', '🥈', '🥉'];
              const rankColors = ['#FEF3C7', '#F3F4F6', '#FED7AA'];
              
              return (
                <View key={emp.id} style={styles.employeeCard}>
                  <View style={[
                    styles.employeeRank,
                    { backgroundColor: rankColors[index] || '#F9FAFB' }
                  ]}>
                    <Text style={styles.employeeRankEmoji}>
                      {medals[index] || `#${index + 1}`}
                    </Text>
                  </View>
                  
                  <View style={styles.employeeInfo}>
                    <Text style={styles.employeeName}>{emp.name}</Text>
                    <View style={styles.employeeMeta}>
                      <Text style={styles.employeeBranch}>{emp.branch}</Text>
                      <Text style={styles.employeeRole}>• {emp.role}</Text>
                    </View>
                  </View>
                  
                  <View style={styles.employeeStats}>
                    <Text style={styles.employeeSalesValue}>
                      {((emp.sales || 0) / 1000).toFixed(0)}K
                    </Text>
                    <Text style={styles.employeeSalesLabel}>
                      {emp.salesCount || 0} sotuv
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>
        </View>

        <View style={styles.bottomSpacing} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
    backgroundColor: '#FFFFFF',
    paddingTop: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 3,
    elevation: 2,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  headerLeft: {
    flex: 1,
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  logoBox: {
    width: 50,
    height: 50,
    backgroundColor: '#0052CC',
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 10,
    shadowColor: '#0052CC',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  logo: {
    width: '100%',
    height: '100%',
  },
  logoTextContainer: {
    gap: 2,
  },
  logoText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
    letterSpacing: 0.5,
  },
  logoSubtext: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '500',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  logoutButton: {
    width: 44,
    height: 44,
    backgroundColor: '#FEF2F2',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#DC2626',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 1,
  },
  logoutIcon: {
    fontSize: 22,
    color: '#DC2626',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 20,
  },
  heroSection: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 12,
    gap: 16,
  },
  welcomeCard: {
    backgroundColor: '#0052CC',
    borderRadius: 20,
    padding: 24,
    shadowColor: '#0052CC',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 6,
  },
  welcomeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  welcomeTextContainer: {
    flex: 1,
    gap: 6,
  },
  welcomeTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    letterSpacing: 0.3,
  },
  welcomeSubtitle: {
    fontSize: 15,
    color: 'rgba(255,255,255,0.85)',
    fontWeight: '500',
  },
  userBadge: {
    width: 48,
    height: 48,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  userBadgeIcon: {
    fontSize: 24,
  },
  periodSelectorCard: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 2,
  },
  periodButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
  },
  periodButtonActive: {
    backgroundColor: '#0052CC',
    shadowColor: '#0052CC',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 2,
  },
  periodText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6B7280',
  },
  periodTextActive: {
    color: '#FFFFFF',
  },
  metricsSection: {
    paddingHorizontal: 20,
    paddingTop: 16,
    gap: 16,
  },
  mainMetricsGrid: {
    flexDirection: 'row',
    gap: 14,
  },
  mainMetricCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 3,
  },
  metricCardPrimary: {
    borderLeftWidth: 4,
    borderLeftColor: '#0052CC',
  },
  metricCardSecondary: {
    borderLeftWidth: 4,
    borderLeftColor: '#059669',
  },
  metricHeader: {
    marginBottom: 16,
  },
  metricIconContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  metricIconBox: {
    width: 52,
    height: 52,
    backgroundColor: '#F9FAFB',
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  metricIcon: {
    fontSize: 26,
  },
  metricBadge: {
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  metricBadgeSuccess: {
    backgroundColor: '#D1FAE5',
  },
  metricBadgeText: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#0052CC',
  },
  metricBadgeTextSuccess: {
    color: '#059669',
  },
  metricContent: {
    marginBottom: 12,
  },
  metricLabel: {
    fontSize: 13,
    color: '#6B7280',
    marginBottom: 8,
    fontWeight: '600',
  },
  metricValue: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#111827',
    letterSpacing: -1,
  },
  metricUnit: {
    fontSize: 13,
    color: '#9CA3AF',
    marginTop: 2,
    fontWeight: '500',
  },
  metricFooter: {
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  metricFooterText: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '500',
  },
  quickStatsSection: {
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  quickStatsGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  quickStatCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    gap: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  quickStatWarning: {
    borderTopWidth: 3,
    borderTopColor: '#F59E0B',
  },
  quickStatInfo: {
    borderTopWidth: 3,
    borderTopColor: '#3B82F6',
  },
  quickStatSuccess: {
    borderTopWidth: 3,
    borderTopColor: '#10B981',
  },
  quickStatIcon: {
    width: 44,
    height: 44,
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quickStatEmoji: {
    fontSize: 22,
  },
  quickStatContent: {
    alignItems: 'center',
    gap: 2,
  },
  quickStatValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
  },
  quickStatLabel: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '600',
  },
  menuSection: {
    paddingHorizontal: 20,
    paddingTop: 24,
    gap: 16,
  },
  sectionHeaderContainer: {
    gap: 4,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
    letterSpacing: 0.2,
  },
  sectionSubtitle: {
    fontSize: 13,
    color: '#6B7280',
    fontWeight: '500',
  },
  menuGrid: {
    gap: 12,
  },
  menuCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  menuCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 18,
    gap: 14,
  },
  menuIconContainer: {
    width: 52,
    height: 52,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  menuCardIcon: {
    fontSize: 26,
  },
  menuCardText: {
    flex: 1,
    gap: 3,
  },
  menuCardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
  },
  menuCardSubtitle: {
    fontSize: 13,
    color: '#6B7280',
    fontWeight: '500',
  },
  menuCardArrow: {
    width: 32,
    height: 32,
    backgroundColor: '#F9FAFB',
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  menuCardArrowIcon: {
    fontSize: 16,
    color: '#6B7280',
  },
  performanceSection: {
    paddingHorizontal: 20,
    paddingTop: 24,
    gap: 16,
  },
  viewAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#F9FAFB',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
  },
  viewAllText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#0052CC',
  },
  viewAllArrow: {
    fontSize: 14,
    color: '#0052CC',
  },
  branchesContainer: {
    gap: 12,
  },
  branchCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 20,
    gap: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  branchCardTop: {
    borderWidth: 2,
    borderColor: '#FEF3C7',
    backgroundColor: '#FFFBEB',
  },
  branchCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  branchRankBadge: {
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
    gap: 3,
  },
  branchName: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#111827',
  },
  branchAddress: {
    fontSize: 13,
    color: '#6B7280',
    fontWeight: '500',
  },
  branchRating: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
  },
  ratingIcon: {
    fontSize: 14,
  },
  ratingValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#92400E',
  },
  branchMetrics: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  branchMetricItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  branchMetricIcon: {
    fontSize: 20,
  },
  branchMetricValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#111827',
  },
  branchMetricLabel: {
    fontSize: 11,
    color: '#9CA3AF',
    marginTop: 1,
    fontWeight: '600',
  },
  metricDivider: {
    width: 1,
    height: 32,
    backgroundColor: '#E5E7EB',
  },
  branchProgressSection: {
    gap: 8,
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  progressBar: {
    flex: 1,
    height: 10,
    backgroundColor: '#E5E7EB',
    borderRadius: 5,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#0052CC',
    borderRadius: 5,
  },
  progressFillTop: {
    backgroundColor: '#F59E0B',
  },
  progressPercentage: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#0052CC',
    minWidth: 40,
    textAlign: 'right',
  },
  progressLabel: {
    fontSize: 12,
    color: '#9CA3AF',
    fontWeight: '500',
  },
  employeesSection: {
    paddingHorizontal: 20,
    paddingTop: 24,
    gap: 16,
  },
  employeesList: {
    gap: 10,
  },
  employeeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    gap: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  employeeRank: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  employeeRankEmoji: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  employeeInfo: {
    flex: 1,
    gap: 4,
  },
  employeeName: {
    fontSize: 15,
    fontWeight: '700',
    color: '#111827',
  },
  employeeMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  employeeBranch: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '500',
  },
  employeeRole: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  employeeStats: {
    alignItems: 'flex-end',
    gap: 2,
  },
  employeeSalesValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#059669',
  },
  employeeSalesLabel: {
    fontSize: 11,
    color: '#9CA3AF',
    fontWeight: '600',
  },
  bottomSpacing: {
    height: 40,
  },
});

export default AdminDashboard;