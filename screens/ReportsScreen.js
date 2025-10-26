// screens/ReportsScreen.js - WITH CHART-KIT! 🎨
import { useState } from 'react';
import {
  Dimensions,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  BarChart,
  LineChart,
  PieChart
} from 'react-native-chart-kit';

const { width } = Dimensions.get('window');

export default function ReportsScreen({ 
  branches,
  employees,
  products,
  salesHistory,
  debts,
  onBack,
}) {
  const [selectedPeriod, setSelectedPeriod] = useState('today');
  const [selectedReport, setSelectedReport] = useState('overview');

  // Safety checks
  const safeBranches = branches || [];
  const safeEmployees = employees || [];
  const safeProducts = products || [];
  const safeDebts = debts || [];

  // Calculate stats based on period
  const calculateStats = () => {
    if (selectedPeriod === 'today') {
      const totalSales = safeBranches.reduce((sum, b) => sum + (b.todaySales || 0), 0);
      const totalCount = safeBranches.reduce((sum, b) => sum + (b.todayCount || 0), 0);
      return { totalSales, totalCount };
    }
    if (selectedPeriod === 'week') {
      return { 
        totalSales: safeBranches.reduce((sum, b) => sum + (b.todaySales || 0), 0) * 7,
        totalCount: safeBranches.reduce((sum, b) => sum + (b.todayCount || 0), 0) * 7
      };
    }
    if (selectedPeriod === 'month') {
      return { 
        totalSales: safeBranches.reduce((sum, b) => sum + (b.todaySales || 0), 0) * 30,
        totalCount: safeBranches.reduce((sum, b) => sum + (b.todayCount || 0), 0) * 30
      };
    }
    return { totalSales: 0, totalCount: 0 };
  };

  const { totalSales, totalCount } = calculateStats();
  const averageCheck = totalCount > 0 ? Math.round(totalSales / totalCount) : 0;
  const lowStockCount = safeProducts.filter(p => 
    Object.values(p.stock || {}).some(qty => qty < 15)
  ).length;

  // Chart config
  const chartConfig = {
    backgroundColor: '#ffffff',
    backgroundGradientFrom: '#ffffff',
    backgroundGradientTo: '#ffffff',
    decimalPlaces: 1,
    color: (opacity = 1) => `rgba(59, 130, 246, ${opacity})`,
    labelColor: (opacity = 1) => `rgba(100, 116, 139, ${opacity})`,
    style: {
      borderRadius: 16,
    },
    propsForDots: {
      r: '6',
      strokeWidth: '2',
      stroke: '#3B82F6'
    },
    propsForBackgroundLines: {
      strokeDasharray: '',
      stroke: '#E2E8F0',
      strokeWidth: 1,
    },
  };

  // Period options
  const periods = [
    { id: 'today', name: 'Bugun', icon: '📊' },
    { id: 'week', name: 'Hafta', icon: '📅' },
    { id: 'month', name: 'Oy', icon: '📆' },
  ];

  // Report types
  const reportTypes = [
    { id: 'overview', name: 'Umumiy', icon: '📊' },
    { id: 'sales', name: 'Sotuvlar', icon: '💰' },
    { id: 'branches', name: 'Filiallar', icon: '🏢' },
    { id: 'employees', name: 'Xodimlar', icon: '👥' },
    { id: 'products', name: 'Mahsulotlar', icon: '📦' },
    { id: 'debts', name: 'Qarzlar', icon: '💳' },
  ];

  // Prepare branch bar chart data
  const branchBarData = {
    labels: safeBranches.map(b => b.name.substring(0, 8)),
    datasets: [{
      data: safeBranches.length > 0 
        ? safeBranches.map(b => (b.todaySales || 0) / 1000000)
        : [0],
    }]
  };

  // Prepare sales line chart data (weekly trend)
  const salesLineData = {
    labels: ['Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh', 'Ya'],
    datasets: [{
      data: [65, 78, 70, 85, 92, 88, 95],
      color: (opacity = 1) => `rgba(59, 130, 246, ${opacity})`,
      strokeWidth: 3,
    }]
  };

  // Prepare products bar chart data (top 10 products)
  const sortedProducts = [...safeProducts]
    .map(p => ({
      name: p.name,
      stock: Object.values(p.stock || {}).reduce((sum, qty) => sum + qty, 0)
    }))
    .sort((a, b) => b.stock - a.stock)
    .slice(0, 10);

  const productsBarData = {
    labels: sortedProducts.map(p => p.name.substring(0, 8)),
    datasets: [{
      data: sortedProducts.length > 0 
        ? sortedProducts.map(p => p.stock)
        : [0],
    }]
  };

  // Prepare debts pie chart data
  const totalDebtsAmount = safeDebts.reduce((sum, d) => sum + (d.totalAmount || 0), 0);
  const remainingDebtsAmount = safeDebts.reduce((sum, d) => sum + (d.remainingAmount || 0), 0);
  const paidDebtsAmount = totalDebtsAmount - remainingDebtsAmount;
  
  const debtsPieData = [
    {
      name: 'Aktiv',
      amount: remainingDebtsAmount,
      color: '#F59E0B',
      legendFontColor: '#64748B',
      legendFontSize: 12,
    },
    {
      name: 'To\'langan',
      amount: paidDebtsAmount,
      color: '#10B981',
      legendFontColor: '#64748B',
      legendFontSize: 12,
    },
  ];

  // Prepare products by category pie chart
  const categories = [...new Set(safeProducts.map(p => p.category))];
  const categoryPieData = categories.map((category, index) => {
    const categoryProducts = safeProducts.filter(p => p.category === category);
    const categoryStock = categoryProducts.reduce((sum, p) => 
      sum + Object.values(p.stock || {}).reduce((s, qty) => s + qty, 0), 0
    );
    const colors = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899'];
    
    return {
      name: category,
      amount: categoryStock,
      color: colors[index % colors.length],
      legendFontColor: '#64748B',
      legendFontSize: 12,
    };
  });

  // Prepare employee performance data (top 10)
  const topEmployees = [...safeEmployees]
    .filter(emp => emp.role !== 'Administrator')
    .sort((a, b) => (b.sales || 0) - (a.sales || 0))
    .slice(0, 10);

  const employeeBarData = {
    labels: topEmployees.map(e => e.name.split(' ')[0].substring(0, 6)),
    datasets: [{
      data: topEmployees.length > 0 
        ? topEmployees.map(e => (e.sales || 0) / 1000000)
        : [0],
    }]
  };

  // Render Overview
  const renderOverview = () => (
    <View style={styles.content}>
      {/* Main Stats Cards */}
      <View style={styles.statsGrid}>
        <View style={[styles.statCard, { backgroundColor: '#EFF6FF' }]}>
          <Text style={styles.statIcon}>💰</Text>
          <Text style={styles.statValue}>{(totalSales / 1000000).toFixed(2)}M</Text>
          <Text style={styles.statLabel}>Umumiy Sotuv</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: '#D1FAE5' }]}>
          <Text style={styles.statIcon}>📈</Text>
          <Text style={styles.statValue}>{totalCount}</Text>
          <Text style={styles.statLabel}>Sotuvlar</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: '#FEF3C7' }]}>
          <Text style={styles.statIcon}>💳</Text>
          <Text style={styles.statValue}>{(averageCheck / 1000).toFixed(0)}K</Text>
          <Text style={styles.statLabel}>O'rtacha</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: '#FEE2E2' }]}>
          <Text style={styles.statIcon}>⚠️</Text>
          <Text style={styles.statValue}>{lowStockCount}</Text>
          <Text style={styles.statLabel}>Kam Stock</Text>
        </View>
      </View>

      {/* Branch Bar Chart */}
      {safeBranches.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📊 Filiallar bo'yicha sotuv</Text>
          <Text style={styles.sectionSubtitle}>Million so'mda</Text>
          <View style={styles.chartCard}>
            <BarChart
              data={branchBarData}
              width={width - 64}
              height={220}
              chartConfig={chartConfig}
              style={styles.chart}
              verticalLabelRotation={30}
              showValuesOnTopOfBars
              fromZero
            />
          </View>
        </View>
      )}

      {/* Sales Trend Line Chart */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>📈 Haftalik sotuvlar trendi</Text>
        <Text style={styles.sectionSubtitle}>Foizda</Text>
        <View style={styles.chartCard}>
          <LineChart
            data={salesLineData}
            width={width - 64}
            height={200}
            chartConfig={{
              ...chartConfig,
              color: (opacity = 1) => `rgba(16, 185, 129, ${opacity})`,
            }}
            style={styles.chart}
            bezier
            fromZero
          />
        </View>
        <View style={styles.trendStats}>
          <View style={styles.trendStatItem}>
            <Text style={styles.trendStatIcon}>📈</Text>
            <Text style={styles.trendStatLabel}>O'sish</Text>
            <Text style={styles.trendStatValue}>+15%</Text>
          </View>
          <View style={styles.trendStatItem}>
            <Text style={styles.trendStatIcon}>⭐</Text>
            <Text style={styles.trendStatLabel}>Eng yuqori</Text>
            <Text style={styles.trendStatValue}>Yakshanba</Text>
          </View>
          <View style={styles.trendStatItem}>
            <Text style={styles.trendStatIcon}>💰</Text>
            <Text style={styles.trendStatLabel}>O'rtacha</Text>
            <Text style={styles.trendStatValue}>81%</Text>
          </View>
        </View>
      </View>

      {/* Quick Stats */}
      <View style={styles.quickStatsGrid}>
        <View style={styles.quickStatItem}>
          <Text style={styles.quickStatIcon}>🏢</Text>
          <Text style={styles.quickStatValue}>{safeBranches.length}</Text>
          <Text style={styles.quickStatLabel}>Filiallar</Text>
        </View>
        <View style={styles.quickStatItem}>
          <Text style={styles.quickStatIcon}>👥</Text>
          <Text style={styles.quickStatValue}>{safeEmployees.length}</Text>
          <Text style={styles.quickStatLabel}>Xodimlar</Text>
        </View>
        <View style={styles.quickStatItem}>
          <Text style={styles.quickStatIcon}>📦</Text>
          <Text style={styles.quickStatValue}>{safeProducts.length}</Text>
          <Text style={styles.quickStatLabel}>Mahsulotlar</Text>
        </View>
        <View style={styles.quickStatItem}>
          <Text style={styles.quickStatIcon}>💰</Text>
          <Text style={styles.quickStatValue}>{safeDebts.length}</Text>
          <Text style={styles.quickStatLabel}>Qarzlar</Text>
        </View>
      </View>
    </View>
  );

  // Render Sales Report
  const renderSales = () => (
    <View style={styles.content}>
      {/* Sales Line Chart */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>📈 Sotuvlar trendi</Text>
        <Text style={styles.sectionSubtitle}>Hafta davomida</Text>
        <View style={styles.chartCard}>
          <LineChart
            data={salesLineData}
            width={width - 64}
            height={220}
            chartConfig={chartConfig}
            style={styles.chart}
            bezier
            fromZero
          />
        </View>
      </View>

      {/* Sales by Branch */}
      {safeBranches.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🏢 Filiallar bo'yicha sotuvlar</Text>
          <Text style={styles.sectionSubtitle}>Million so'mda</Text>
          <View style={styles.chartCard}>
            <BarChart
              data={branchBarData}
              width={width - 64}
              height={220}
              chartConfig={{
                ...chartConfig,
                color: (opacity = 1) => `rgba(245, 158, 11, ${opacity})`,
              }}
              style={styles.chart}
              showValuesOnTopOfBars
              fromZero
            />
          </View>
        </View>
      )}

      {/* Stats */}
      <View style={styles.salesStatsGrid}>
        <View style={styles.salesStatCard}>
          <Text style={styles.salesStatLabel}>Jami sotuv</Text>
          <Text style={styles.salesStatValue}>{(totalSales / 1000000).toFixed(2)}M</Text>
        </View>
        <View style={styles.salesStatCard}>
          <Text style={styles.salesStatLabel}>Sotuvlar soni</Text>
          <Text style={styles.salesStatValue}>{totalCount}</Text>
        </View>
        <View style={styles.salesStatCard}>
          <Text style={styles.salesStatLabel}>O'rtacha chek</Text>
          <Text style={styles.salesStatValue}>{(averageCheck / 1000).toFixed(0)}K</Text>
        </View>
      </View>
    </View>
  );

  // Render Branches Report
  const renderBranches = () => (
    <View style={styles.content}>
      {/* Branch Performance Chart */}
      {safeBranches.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🏢 Filiallar samaradorligi</Text>
          <Text style={styles.sectionSubtitle}>Sotuv (Million so'm)</Text>
          <View style={styles.chartCard}>
            <BarChart
              data={branchBarData}
              width={width - 64}
              height={240}
              chartConfig={{
                ...chartConfig,
                color: (opacity = 1) => `rgba(139, 92, 246, ${opacity})`,
              }}
              style={styles.chart}
              showValuesOnTopOfBars
              fromZero
              verticalLabelRotation={20}
            />
          </View>
        </View>
      )}

      {/* Branch Details */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>📊 Batafsil ma'lumot</Text>
        {safeBranches.map((branch, index) => (
          <View key={branch.id} style={styles.branchCard}>
            <View style={styles.branchCardHeader}>
              <View style={styles.branchCardRank}>
                <Text style={styles.branchCardRankText}>#{index + 1}</Text>
              </View>
              <View style={styles.branchCardInfo}>
                <Text style={styles.branchCardName}>{branch.name}</Text>
                <Text style={styles.branchCardAddress}>{branch.address}</Text>
              </View>
            </View>
            <View style={styles.branchCardStats}>
              <View style={styles.branchCardStat}>
                <Text style={styles.branchCardStatLabel}>Sotuv</Text>
                <Text style={styles.branchCardStatValue}>
                  {((branch.todaySales || 0) / 1000000).toFixed(1)}M
                </Text>
              </View>
              <View style={styles.branchCardStat}>
                <Text style={styles.branchCardStatLabel}>Sotuvlar</Text>
                <Text style={styles.branchCardStatValue}>{branch.todayCount || 0}</Text>
              </View>
            </View>
          </View>
        ))}
      </View>
    </View>
  );

  // Render Employees Report
  const renderEmployees = () => (
    <View style={styles.content}>
      {/* Employee Performance Chart */}
      {topEmployees.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>👥 Xodimlar reytingi (TOP 10)</Text>
          <Text style={styles.sectionSubtitle}>Sotuv (Million so'm)</Text>
          <View style={styles.chartCard}>
            <BarChart
              data={employeeBarData}
              width={width - 64}
              height={240}
              chartConfig={{
                ...chartConfig,
                color: (opacity = 1) => `rgba(236, 72, 153, ${opacity})`,
              }}
              style={styles.chart}
              showValuesOnTopOfBars
              fromZero
              verticalLabelRotation={30}
            />
          </View>
        </View>
      )}

      {/* Employee List */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>📋 Batafsil ro'yxat</Text>
        {topEmployees.map((employee, index) => (
          <View key={employee.id} style={styles.employeeCard}>
            <View style={styles.employeeCardHeader}>
              <Text style={styles.employeeCardRank}>
                {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `#${index + 1}`}
              </Text>
              <View style={styles.employeeCardInfo}>
                <Text style={styles.employeeCardName}>{employee.name}</Text>
                <Text style={styles.employeeCardBranch}>{employee.branch}</Text>
              </View>
              <Text style={styles.employeeCardValue}>
                {((employee.sales || 0) / 1000000).toFixed(2)}M
              </Text>
            </View>
          </View>
        ))}
      </View>
    </View>
  );

  // Render Products Report
  const renderProducts = () => {
    const totalStock = safeProducts.reduce((sum, p) => 
      sum + Object.values(p.stock || {}).reduce((s, qty) => s + qty, 0), 0
    );

    return (
      <View style={styles.content}>
        {/* Product Stats */}
        <View style={styles.productStatsGrid}>
          <View style={styles.productStatCard}>
            <Text style={styles.productStatIcon}>📦</Text>
            <Text style={styles.productStatValue}>{safeProducts.length}</Text>
            <Text style={styles.productStatLabel}>Mahsulotlar</Text>
          </View>
          <View style={styles.productStatCard}>
            <Text style={styles.productStatIcon}>⚠️</Text>
            <Text style={styles.productStatValue}>{lowStockCount}</Text>
            <Text style={styles.productStatLabel}>Kam</Text>
          </View>
          <View style={styles.productStatCard}>
            <Text style={styles.productStatIcon}>📊</Text>
            <Text style={styles.productStatValue}>{totalStock}</Text>
            <Text style={styles.productStatLabel}>Jami</Text>
          </View>
        </View>

        {/* Products Bar Chart */}
        {sortedProducts.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>📦 Mahsulotlar (TOP 10)</Text>
            <Text style={styles.sectionSubtitle}>Stock miqdori</Text>
            <View style={styles.chartCard}>
              <BarChart
                data={productsBarData}
                width={width - 64}
                height={240}
                chartConfig={{
                  ...chartConfig,
                  color: (opacity = 1) => `rgba(34, 197, 94, ${opacity})`,
                }}
                style={styles.chart}
                showValuesOnTopOfBars
                fromZero
                verticalLabelRotation={40}
              />
            </View>
          </View>
        )}

        {/* Category Pie Chart */}
        {categoryPieData.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>🍩 Kategoriyalar bo'yicha</Text>
            <Text style={styles.sectionSubtitle}>Stock taqsimoti</Text>
            <View style={styles.chartCard}>
              <PieChart
                data={categoryPieData}
                width={width - 64}
                height={220}
                chartConfig={chartConfig}
                accessor="amount"
                backgroundColor="transparent"
                paddingLeft="15"
                center={[10, 0]}
                absolute
              />
            </View>
          </View>
        )}

        {/* Product List */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📋 Batafsil ro'yxat</Text>
          {sortedProducts.slice(0, 15).map((product, index) => (
            <View key={index} style={styles.productCard}>
              <View style={styles.productCardHeader}>
                <Text style={styles.productCardRank}>#{index + 1}</Text>
                <View style={styles.productCardInfo}>
                  <Text style={styles.productCardName}>{product.name}</Text>
                  <Text style={styles.productCardStock}>
                    {product.stock} dona
                  </Text>
                </View>
              </View>
            </View>
          ))}
        </View>
      </View>
    );
  };

  // Render Debts Report
  const renderDebts = () => {
    const activeDebtsCount = safeDebts.filter(d => d.status === 'active').length;
    const paidDebtsCount = safeDebts.filter(d => d.status === 'paid').length;

    return (
      <View style={styles.content}>
        {/* Debt Stats */}
        <View style={styles.statsGrid}>
          <View style={[styles.statCard, { backgroundColor: '#DBEAFE' }]}>
            <Text style={styles.statIcon}>📊</Text>
            <Text style={styles.statValue}>{(totalDebtsAmount / 1000000).toFixed(1)}M</Text>
            <Text style={styles.statLabel}>Jami</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: '#FEF3C7' }]}>
            <Text style={styles.statIcon}>⏳</Text>
            <Text style={styles.statValue}>{(remainingDebtsAmount / 1000000).toFixed(1)}M</Text>
            <Text style={styles.statLabel}>Aktiv</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: '#D1FAE5' }]}>
            <Text style={styles.statIcon}>✓</Text>
            <Text style={styles.statValue}>{(paidDebtsAmount / 1000000).toFixed(1)}M</Text>
            <Text style={styles.statLabel}>To'langan</Text>
          </View>
        </View>

        {/* Debts Pie Chart */}
        {safeDebts.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>💰 Qarzlar taqsimoti</Text>
            <Text style={styles.sectionSubtitle}>Aktiv va to'langan</Text>
            <View style={styles.chartCard}>
              <PieChart
                data={debtsPieData}
                width={width - 64}
                height={220}
                chartConfig={chartConfig}
                accessor="amount"
                backgroundColor="transparent"
                paddingLeft="15"
                center={[10, 0]}
                absolute
              />
            </View>
          </View>
        )}

        {/* Debts by Branch */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🏢 Filiallar bo'yicha qarzlar</Text>
          {safeBranches.map((branch, index) => {
            const branchDebts = safeDebts.filter(d => d.branch === branch.name);
            const branchDebtsAmount = branchDebts.reduce((sum, d) => sum + (d.remainingAmount || 0), 0);
            
            if (branchDebtsAmount === 0) return null;
            
            return (
              <View key={index} style={styles.debtBranchCard}>
                <View style={styles.debtBranchHeader}>
                  <Text style={styles.debtBranchName}>{branch.name}</Text>
                  <Text style={styles.debtBranchAmount}>
                    {(branchDebtsAmount / 1000).toFixed(0)}K
                  </Text>
                </View>
                <Text style={styles.debtBranchCount}>
                  {branchDebts.length} ta qarz
                </Text>
              </View>
            );
          })}
        </View>

        {/* Recent Debts */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📋 So'nggi qarzlar</Text>
          {[...safeDebts]
            .sort((a, b) => new Date(b.givenDate) - new Date(a.givenDate))
            .slice(0, 10)
            .map(debt => (
              <View key={debt.id} style={styles.debtCard}>
                <View style={styles.debtCardHeader}>
                  <Text style={styles.debtCardName}>{debt.customerName}</Text>
                  <Text style={[
                    styles.debtCardStatus,
                    debt.status === 'paid' && styles.debtCardStatusPaid
                  ]}>
                    {debt.status === 'active' ? '⏳' : '✓'}
                  </Text>
                </View>
                <View style={styles.debtCardStats}>
                  <Text style={styles.debtCardStat}>
                    Jami: {((debt.totalAmount || 0) / 1000).toFixed(0)}K
                  </Text>
                  <Text style={styles.debtCardStat}>
                    Qolgan: {((debt.remainingAmount || 0) / 1000).toFixed(0)}K
                  </Text>
                </View>
              </View>
            ))}
        </View>
      </View>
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
          <Text style={styles.headerTitle}>Hisobotlar</Text>
          <Text style={styles.headerSubtitle}>Statistika va tahlil</Text>
        </View>
      </View>

      {/* Period Selector */}
      <View style={styles.periodContainer}>
        {periods.map(period => (
          <TouchableOpacity
            key={period.id}
            style={[
              styles.periodButton,
              selectedPeriod === period.id && styles.periodButtonActive
            ]}
            onPress={() => setSelectedPeriod(period.id)}
          >
            <Text style={styles.periodIcon}>{period.icon}</Text>
            <Text style={[
              styles.periodText,
              selectedPeriod === period.id && styles.periodTextActive
            ]}>
              {period.name}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Report Type Tabs */}
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        style={styles.tabsContainer}
        contentContainerStyle={styles.tabsContent}
      >
        {reportTypes.map(type => (
          <TouchableOpacity
            key={type.id}
            style={[
              styles.tab,
              selectedReport === type.id && styles.tabActive
            ]}
            onPress={() => setSelectedReport(type.id)}
          >
            <Text style={styles.tabIcon}>{type.icon}</Text>
            <Text style={[
              styles.tabText,
              selectedReport === type.id && styles.tabTextActive
            ]}>
              {type.name}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Content */}
      <ScrollView 
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
      >
        {selectedReport === 'overview' && renderOverview()}
        {selectedReport === 'sales' && renderSales()}
        {selectedReport === 'branches' && renderBranches()}
        {selectedReport === 'employees' && renderEmployees()}
        {selectedReport === 'products' && renderProducts()}
        {selectedReport === 'debts' && renderDebts()}
        
        <View style={{ height: 40 }} />
      </ScrollView>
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
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  backButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  backIcon: {
    fontSize: 20,
    color: '#334155',
  },
  headerTitleContainer: {
    flex: 1,
    marginLeft: 12,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#0F172A',
  },
  headerSubtitle: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  
  // Period Selector
  periodContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    gap: 8,
  },
  periodButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: '#F8FAFC',
    gap: 6,
  },
  periodButtonActive: {
    backgroundColor: '#3B82F6',
  },
  periodIcon: {
    fontSize: 14,
  },
  periodText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#64748B',
  },
  periodTextActive: {
    color: '#FFFFFF',
  },

  // Tabs
  tabsContainer: {
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    maxHeight: 50,
  },
  tabsContent: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    gap: 6,
  },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
    backgroundColor: '#F8FAFC',
    gap: 4,
  },
  tabActive: {
    backgroundColor: '#3B82F6',
  },
  tabIcon: {
    fontSize: 12,
  },
  tabText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#64748B',
  },
  tabTextActive: {
    color: '#FFFFFF',
  },

  // Content
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 16,
  },

  // Stats Grid
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 16,
  },
  statCard: {
    flex: 1,
    minWidth: '45%',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  statIcon: {
    fontSize: 24,
    marginBottom: 8,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#0F172A',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#64748B',
    textAlign: 'center',
  },

  // Section
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0F172A',
    marginBottom: 4,
  },
  sectionSubtitle: {
    fontSize: 12,
    color: '#64748B',
    marginBottom: 12,
  },

  // Chart Card
  chartCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 16,
    alignItems: 'center',
  },
  chart: {
    borderRadius: 8,
  },

  // Trend Stats
  trendStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginTop: 12,
  },
  trendStatItem: {
    alignItems: 'center',
  },
  trendStatIcon: {
    fontSize: 16,
    marginBottom: 4,
  },
  trendStatLabel: {
    fontSize: 10,
    color: '#64748B',
    marginBottom: 2,
  },
  trendStatValue: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#0F172A',
  },

  // Quick Stats Grid
  quickStatsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  quickStatItem: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: '#FFFFFF',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  quickStatIcon: {
    fontSize: 20,
    marginBottom: 6,
  },
  quickStatValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#0F172A',
    marginBottom: 2,
  },
  quickStatLabel: {
    fontSize: 11,
    color: '#64748B',
  },

  // Sales Stats
  salesStatsGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  salesStatCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  salesStatLabel: {
    fontSize: 11,
    color: '#64748B',
    marginBottom: 4,
  },
  salesStatValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0F172A',
  },

  // Product Stats
  productStatsGrid: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  productStatCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  productStatIcon: {
    fontSize: 20,
    marginBottom: 6,
  },
  productStatValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#0F172A',
    marginBottom: 2,
  },
  productStatLabel: {
    fontSize: 10,
    color: '#64748B',
  },

  // Branch Card
  branchCard: {
    backgroundColor: '#FFFFFF',
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  branchCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  branchCardRank: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#3B82F6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  branchCardRankText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  branchCardInfo: {
    flex: 1,
  },
  branchCardName: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#0F172A',
    marginBottom: 2,
  },
  branchCardAddress: {
    fontSize: 11,
    color: '#64748B',
  },
  branchCardStats: {
    flexDirection: 'row',
    gap: 20,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
  },
  branchCardStat: {
    flex: 1,
  },
  branchCardStatLabel: {
    fontSize: 11,
    color: '#64748B',
    marginBottom: 3,
  },
  branchCardStatValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#0F172A',
  },

  // Employee Card
  employeeCard: {
    backgroundColor: '#FFFFFF',
    padding: 12,
    borderRadius: 8,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  employeeCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  employeeCardRank: {
    fontSize: 16,
    marginRight: 10,
  },
  employeeCardInfo: {
    flex: 1,
  },
  employeeCardName: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#0F172A',
    marginBottom: 2,
  },
  employeeCardBranch: {
    fontSize: 11,
    color: '#64748B',
  },
  employeeCardValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#3B82F6',
  },

  // Product Card
  productCard: {
    backgroundColor: '#FFFFFF',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  productCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  productCardRank: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#64748B',
    marginRight: 10,
  },
  productCardInfo: {
    flex: 1,
  },
  productCardName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0F172A',
    marginBottom: 2,
  },
  productCardStock: {
    fontSize: 12,
    color: '#64748B',
  },

  // Debt Branch Card
  debtBranchCard: {
    backgroundColor: '#FFFFFF',
    padding: 12,
    borderRadius: 8,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  debtBranchHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  debtBranchName: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#0F172A',
  },
  debtBranchAmount: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#F59E0B',
  },
  debtBranchCount: {
    fontSize: 12,
    color: '#64748B',
  },

  // Debt Card
  debtCard: {
    backgroundColor: '#FFFFFF',
    padding: 12,
    borderRadius: 8,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  debtCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  debtCardName: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#0F172A',
  },
  debtCardStatus: {
    fontSize: 16,
  },
  debtCardStatusPaid: {
    color: '#10B981',
  },
  debtCardStats: {
    flexDirection: 'row',
    gap: 16,
  },
  debtCardStat: {
    fontSize: 12,
    color: '#64748B',
  },
});