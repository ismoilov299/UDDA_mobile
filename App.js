// App.js - Barcha screen'lar bilan
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';



import {
  ActivityIndicator,
  Image,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from 'react-native';

// Import screens (avval yaratamiz, keyin uncomment qilamiz)
// import DashboardScreen from './screens/DashboardScreen';
// import SaleScreen from './screens/SaleScreen';

export default function App() {
  const [currentView, setCurrentView] = useState('login');
  const [currentUser, setCurrentUser] = useState(null);
  const [selectedBranch, setSelectedBranch] = useState('Filial 1');
  
  // Cart state
  const [cart, setCart] = useState([]);
  const [todaySales, setTodaySales] = useState(2450000);
  const [todayCount, setTodayCount] = useState(23);
  
  // Login state
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const products = [
    { id: 1, name: "M1 qisqich", barcode: "4870001234567", price: 15000, stock: { "Filial 1": 47, "Filial 2": 32, "Filial 3": 55 }, category: "Qisqichlar" },
    { id: 2, name: "M2 qisqich", barcode: "4870001234568", price: 18000, stock: { "Filial 1": 28, "Filial 2": 15, "Filial 3": 41 }, category: "Qisqichlar" },
    { id: 3, name: "M3 qisqich", barcode: "4870001234569", price: 22000, stock: { "Filial 1": 89, "Filial 2": 67, "Filial 3": 102 }, category: "Qisqichlar" },
    { id: 4, name: "M4 qisqich", barcode: "4870001234570", price: 25000, stock: { "Filial 1": 34, "Filial 2": 28, "Filial 3": 45 }, category: "Qisqichlar" },
    { id: 5, name: "M5 qisqich", barcode: "4870001234571", price: 30000, stock: { "Filial 1": 12, "Filial 2": 8, "Filial 3": 19 }, category: "Qisqichlar" },
    { id: 6, name: "M6 qisqich", barcode: "4870001234572", price: 35000, stock: { "Filial 1": 3, "Filial 2": 7, "Filial 3": 11 }, category: "Qisqichlar" },
  ];

  const branches = ["Filial 1", "Filial 2", "Filial 3"];

  const demoUsers = [
    { phone: '998901234567', password: 'demo123', name: 'Alisher Karimov', role: 'Sotuvchi' },
    { phone: '998907654321', password: 'admin123', name: 'Abdulaziz', role: 'Administrator' }
  ];

  const formatPhone = (text) => {
    const cleaned = text.replace(/\D/g, '');
    if (cleaned.startsWith('998')) {
      return cleaned.slice(0, 12);
    }
    return cleaned.slice(0, 9);
  };

  const handlePhoneChange = (text) => {
    const formatted = formatPhone(text);
    setPhone(formatted);
    setLoginError('');
  };

  const handleLogin = () => {
    if (phone.length < 9) {
      setLoginError('Telefon raqam noto\'g\'ri formatda');
      return;
    }
    if (password.length < 3) {
      setLoginError('Parol juda qisqa');
      return;
    }

    setLoginError('');
    setIsLoading(true);
    Keyboard.dismiss();

    setTimeout(() => {
      const cleanPhone = phone.replace(/\D/g, '');
      const user = demoUsers.find(u => u.phone === cleanPhone && u.password === password);
      
      if (user) {
        setCurrentUser(user);
        setCurrentView('dashboard');
      } else {
        setLoginError('Telefon raqam yoki parol noto\'g\'ri');
      }
      setIsLoading(false);
    }, 1000);
  };

  const quickLogin = () => {
    setPhone('998901234567');
    setPassword('demo123');
    setLoginError('');
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setCurrentView('login');
    setPhone('');
    setPassword('');
    setCart([]);
  };

  // Cart functions
  const addToCart = (product) => {
    const existing = cart.find(item => item.id === product.id);
    if (existing) {
      setCart(cart.map(item => 
        item.id === product.id 
          ? { ...item, quantity: item.quantity + 1 }
          : item
      ));
    } else {
      setCart([...cart, { ...product, quantity: 1 }]);
    }
  };

  const updateQuantity = (productId, delta) => {
    setCart(cart.map(item => {
      if (item.id === productId) {
        const newQuantity = Math.max(0, item.quantity + delta);
        return newQuantity === 0 ? null : { ...item, quantity: newQuantity };
      }
      return item;
    }).filter(Boolean));
  };

  const removeFromCart = (productId) => {
    setCart(cart.filter(item => item.id !== productId));
  };

  const getTotal = () => {
    return cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  };

  const completeSale = () => {
    const saleAmount = getTotal();
    setTodaySales(prev => prev + saleAmount);
    setTodayCount(prev => prev + 1);
    setCart([]);
    setCurrentView('dashboard');
  };

  // Agar alohida screen fayllar yaratilgan bo'lsa, ularni ishlatamiz:
  // if (currentView === 'dashboard') {
  //   return <DashboardScreen ... />;
  // }
  // if (currentView === 'sale') {
  //   return <SaleScreen ... />;
  // }

  // LOGIN SCREEN
  if (currentView === 'login') {
    return (
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.container}
      >
        <StatusBar style="dark" />
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <ScrollView 
            contentContainerStyle={styles.scrollContainer}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {/* Logo Section */}
            <View style={styles.logoSection}>
              <View style={styles.logoContainerImage}>
                <Image 
                  source={require('./assets/images/udda-logo.png')} 
                  style={styles.logoImage}
                  resizeMode="contain"
                />
              </View>
              <Text style={styles.appName}>UDDA</Text>
              <Text style={styles.appSubtitle}>Sotuv va Omborxona Tizimi</Text>
            </View>

            {/* Login Card */}
            <View style={styles.loginCard}>
              <Text style={styles.welcomeText}>Xush kelibsiz!</Text>
              <Text style={styles.loginSubtext}>Tizimga kirish uchun ma'lumotlaringizni kiriting</Text>

              {/* Phone Input */}
              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Telefon Raqam</Text>
                <View style={styles.inputWrapper}>
                  <Text style={styles.inputPrefix}>+</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="998 90 123 45 67"
                    value={phone}
                    onChangeText={handlePhoneChange}
                    keyboardType="phone-pad"
                    maxLength={12}
                  />
                </View>
              </View>

              {/* Password Input */}
              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Parol</Text>
                <View style={styles.inputWrapper}>
                  <Text style={styles.inputPrefix}>🔒</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Parolingizni kiriting"
                    value={password}
                    onChangeText={(text) => {
                      setPassword(text);
                      setLoginError('');
                    }}
                    secureTextEntry={!showPassword}
                  />
                  <TouchableOpacity 
                    onPress={() => setShowPassword(!showPassword)}
                    style={styles.eyeButton}
                  >
                    <Text style={styles.eyeIcon}>{showPassword ? '👁️' : '👁️‍🗨️'}</Text>
                  </TouchableOpacity>
                </View>
              </View>

              {/* Error Message */}
              {loginError ? (
                <View style={styles.errorContainer}>
                  <Text style={styles.errorIcon}>⚠️</Text>
                  <Text style={styles.errorText}>{loginError}</Text>
                </View>
              ) : null}

              {/* Login Button */}
              <TouchableOpacity
                style={[styles.loginButton, isLoading && styles.loginButtonDisabled]}
                onPress={handleLogin}
                disabled={isLoading}
              >
                {isLoading ? (
                  <ActivityIndicator color="white" size="small" />
                ) : (
                  <>
                    <Text style={styles.loginButtonText}>Kirish</Text>
                    <Text style={styles.loginButtonIcon}>→</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>

            {/* Demo Section */}
            <View style={styles.demoSection}>
              <View style={styles.divider}>
                <View style={styles.dividerLine} />
                <Text style={styles.dividerText}>yoki</Text>
                <View style={styles.dividerLine} />
              </View>

              <TouchableOpacity style={styles.demoButton} onPress={quickLogin}>
                <Text style={styles.demoButtonIcon}>⚡</Text>
                <Text style={styles.demoButtonText}>Demo Hisobga Kirish</Text>
              </TouchableOpacity>

              <View style={styles.demoCredentials}>
                <Text style={styles.demoCredentialLabel}>Demo hisoblar:</Text>
                <Text style={styles.demoCredentialText}>📱 998901234567 / demo123</Text>
                <Text style={styles.demoCredentialText}>👤 998907654321 / admin123</Text>
              </View>
            </View>
          </ScrollView>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    );
  }

  // DASHBOARD SCREEN (oddiy versiya - alohida fayl yaratishimiz mumkin)
  if (currentView === 'dashboard') {
    const averageCheck = Math.round(todaySales / todayCount);
    const lowStockProducts = products.filter(p => p.stock[selectedBranch] < 15);

    return (
      <SafeAreaView style={styles.dashboardContainer}>
        <StatusBar style="dark" />
        
        {/* Header */}
        <View style={styles.dashboardHeader}>
          <View style={styles.dashboardLogoSection}>
            <View style={styles.dashboardLogoBox}>
              <Image 
                source={require('./assets/images/udda-logo.png')} 
                style={styles.dashboardLogo}
                resizeMode="contain"
              />
            </View>
            <View style={styles.dashboardHeaderText}>
              <Text style={styles.dashboardTitle}>UDDA</Text>
              <Text style={styles.dashboardSubtitle}>{currentUser?.name}</Text>
            </View>
          </View>
          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <Text style={styles.logoutText}>Chiqish</Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.dashboardContent}>
          {/* Stats */}
          <View style={styles.statsRow}>
            <View style={[styles.dashboardStatCard, { backgroundColor: '#EFF6FF' }]}>
              <Text style={styles.dashboardStatLabel}>Bugungi Sotuv</Text>
              <Text style={styles.dashboardStatValue}>{todaySales.toLocaleString()}</Text>
              <Text style={styles.dashboardStatUnit}>so'm</Text>
            </View>
            <View style={[styles.dashboardStatCard, { backgroundColor: '#D1FAE5' }]}>
              <Text style={styles.dashboardStatLabel}>Sotuv Soni</Text>
              <Text style={styles.dashboardStatValue}>{todayCount}</Text>
              <Text style={styles.dashboardStatUnit}>ta</Text>
            </View>
          </View>

          {/* New Sale Button */}
          <TouchableOpacity 
            style={styles.newSaleButtonDashboard}
            onPress={() => setCurrentView('sale')}
          >
            <Text style={styles.newSaleIcon}>🛒</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.newSaleTitle}>Yangi Sotuv</Text>
              <Text style={styles.newSaleSubtext}>Mahsulot sotish</Text>
            </View>
            <Text style={styles.newSaleArrow}>→</Text>
          </TouchableOpacity>

          {/* Low Stock */}
          {lowStockProducts.length > 0 && (
            <View style={styles.lowStockCard}>
              <Text style={styles.lowStockTitle}>⚠️ Kam Qolgan: {lowStockProducts.length} ta</Text>
              {lowStockProducts.map(product => (
                <View key={product.id} style={styles.lowStockItem}>
                  <Text style={styles.lowStockName}>{product.name}</Text>
                  <Text style={styles.lowStockCount}>{product.stock[selectedBranch]} dona</Text>
                </View>
              ))}
            </View>
          )}
        </ScrollView>
      </SafeAreaView>
    );
  }

  // SALE SCREEN (oddiy versiya)
  return (
    <SafeAreaView style={styles.saleContainer}>
      <StatusBar style="dark" />
      
      {/* Header */}
      <View style={styles.saleHeader}>
        <TouchableOpacity onPress={() => setCurrentView('dashboard')}>
          <Text style={styles.saleBack}>← Orqaga</Text>
        </TouchableOpacity>
        <Text style={styles.saleTitle}>Yangi Sotuv</Text>
        <Text style={styles.saleCartBadge}>{cart.length}</Text>
      </View>

      <ScrollView style={{ padding: 16 }}>
        {/* Products */}
        <View style={styles.productsGrid}>
          {products.map(product => (
            <TouchableOpacity
              key={product.id}
              style={styles.productCardSale}
              onPress={() => addToCart(product)}
            >
              <Text style={styles.productNameSale}>{product.name}</Text>
              <Text style={styles.productPriceSale}>{product.price.toLocaleString()} so'm</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Cart */}
        {cart.length > 0 && (
          <View style={styles.cartSection}>
            <Text style={styles.cartTitle}>Savat ({cart.length})</Text>
            {cart.map(item => (
              <View key={item.id} style={styles.cartItemSale}>
                <Text style={{ flex: 1 }}>{item.name}</Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <TouchableOpacity onPress={() => updateQuantity(item.id, -1)} style={styles.qtyBtn}>
                    <Text>−</Text>
                  </TouchableOpacity>
                  <Text style={{ fontWeight: 'bold' }}>{item.quantity}</Text>
                  <TouchableOpacity onPress={() => updateQuantity(item.id, 1)} style={styles.qtyBtn}>
                    <Text>+</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}
            
            <Text style={styles.totalText}>Jami: {getTotal().toLocaleString()} so'm</Text>
            
            <TouchableOpacity style={styles.completeBtn} onPress={completeSale}>
              <Text style={styles.completeBtnText}>To'lovni Qabul Qilish</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F0F9FF',
  },
  scrollContainer: {
    flexGrow: 1,
    padding: 24,
    paddingTop: 60,
  },
  logoSection: {
    alignItems: 'center',
    marginBottom: 40,
  },
  logoContainerImage: {
    width: 120,
    height: 120,
    backgroundColor: '#0052CC',
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    padding: 10,
    shadowColor: '#0052CC',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  logoImage: {
    width: '100%',
    height: '100%',
  },
  appName: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#1F2937',
    letterSpacing: 2,
  },
  appSubtitle: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 4,
  },
  loginCard: {
    backgroundColor: 'white',
    borderRadius: 24,
    padding: 24,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
  },
  welcomeText: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 8,
  },
  loginSubtext: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 24,
  },
  inputContainer: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderWidth: 2,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingHorizontal: 16,
    height: 56,
  },
  inputPrefix: {
    fontSize: 16,
    color: '#6B7280',
    marginRight: 8,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: '#1F2937',
  },
  eyeButton: {
    padding: 8,
  },
  eyeIcon: {
    fontSize: 20,
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEE2E2',
    padding: 12,
    borderRadius: 12,
    marginBottom: 16,
  },
  errorIcon: {
    fontSize: 16,
    marginRight: 8,
  },
  errorText: {
    flex: 1,
    fontSize: 14,
    color: '#DC2626',
    fontWeight: '500',
  },
  loginButton: {
    backgroundColor: '#0052CC',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    marginTop: 8,
    shadowColor: '#0052CC',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  loginButtonDisabled: {
    backgroundColor: '#9CA3AF',
    shadowOpacity: 0,
  },
  loginButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
    marginRight: 8,
  },
  loginButtonIcon: {
    color: 'white',
    fontSize: 20,
  },
  demoSection: {
    marginBottom: 24,
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 24,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#E5E7EB',
  },
  dividerText: {
    marginHorizontal: 16,
    fontSize: 12,
    color: '#9CA3AF',
    fontWeight: '500',
  },
  demoButton: {
    backgroundColor: '#3B82F6',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    marginBottom: 16,
  },
  demoButtonIcon: {
    fontSize: 20,
    marginRight: 8,
  },
  demoButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  demoCredentials: {
    backgroundColor: '#EFF6FF',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#DBEAFE',
  },
  demoCredentialLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#1E40AF',
    marginBottom: 8,
  },
  demoCredentialText: {
    fontSize: 13,
    color: '#1E40AF',
    marginTop: 4,
  },
  // Dashboard styles
  dashboardContainer: {
    flex: 1,
    backgroundColor: '#F3F4F6',
  },
  dashboardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'white',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  dashboardLogoSection: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dashboardLogoBox: {
    width: 50,
    height: 50,
    backgroundColor: '#0052CC',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    padding: 6,
  },
  dashboardLogo: {
    width: '100%',
    height: '100%',
  },
  dashboardHeaderText: {
    justifyContent: 'center',
  },
  dashboardTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  dashboardSubtitle: {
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
  },
  dashboardContent: {
    padding: 16,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  dashboardStatCard: {
    flex: 1,
    padding: 16,
    borderRadius: 16,
  },
  dashboardStatLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 4,
  },
  dashboardStatValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  dashboardStatUnit: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  newSaleButtonDashboard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0052CC',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
  },
  newSaleIcon: {
    fontSize: 32,
    marginRight: 16,
  },
  newSaleTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
  },
  newSaleSubtext: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
  },
  newSaleArrow: {
    fontSize: 24,
    color: 'white',
  },
  lowStockCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
  },
  lowStockTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  lowStockItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  lowStockName: {
    fontSize: 14,
    color: '#1F2937',
  },
  lowStockCount: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#F59E0B',
  },
  // Sale screen styles
  saleContainer: {
    flex: 1,
    backgroundColor: '#F3F4F6',
  },
  saleHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'white',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  saleBack: {
    fontSize: 16,
    color: '#0052CC',
    fontWeight: '600',
  },
  saleTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  saleCartBadge: {
    backgroundColor: '#0052CC',
    color: 'white',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    fontSize: 12,
    fontWeight: 'bold',
  },
  productsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 16,
  },
  productCardSale: {
    width: '48%',
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 12,
  },
  productNameSale: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  productPriceSale: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0052CC',
  },
  cartSection: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
  },
  cartTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  cartItemSale: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  qtyBtn: {
    width: 32,
    height: 32,
    backgroundColor: '#F3F4F6',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  totalText: {
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 16,
    marginBottom: 16,
  },
  completeBtn: {
    backgroundColor: '#0052CC',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  completeBtnText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});