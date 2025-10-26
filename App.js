// App.js - TO'LIQ ISHLAYDIGAN VERSIYA ✅
// Barcha yangi funksiyalar: Branches ✅ Reports ✅ Warehouse ✅ Period Filtering ✅
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View
} from 'react-native';

// Import screens
import AdminDashboard from './screens/AdminDashboard';
import BranchesManagement from './screens/BranchesManagement';
import DashboardScreen from './screens/DashboardScreen';
import EmployeesManagement from './screens/EmployeesManagement';
import ProductsManagement from './screens/ProductsManagement';
import ReportsScreen from './screens/ReportsScreen';
import SaleScreen from './screens/SaleScreen';
import WarehouseScreen from './screens/WarehouseScreen';

export default function App() {
  const [currentView, setCurrentView] = useState('login');
  const [currentUser, setCurrentUser] = useState(null);
  const [selectedBranch, setSelectedBranch] = useState('Filial 1');
  
  // Cart state
  const [cart, setCart] = useState([]);
  
  // Login state
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // ============================================
  // DATA - ADMIN BOSHQARADI
  // ============================================
  
  // Products state
  const [products, setProducts] = useState([
    { id: 1, name: "M1 qisqich", barcode: "4870001234567", price: 15000, stock: { "Filial 1": 47, "Filial 2": 32, "Filial 3": 55 }, category: "Qisqichlar" },
    { id: 2, name: "M2 qisqich", barcode: "4870001234568", price: 18000, stock: { "Filial 1": 28, "Filial 2": 15, "Filial 3": 41 }, category: "Qisqichlar" },
    { id: 3, name: "M3 qisqich", barcode: "4870001234569", price: 22000, stock: { "Filial 1": 89, "Filial 2": 67, "Filial 3": 102 }, category: "Qisqichlar" },
    { id: 4, name: "M4 qisqich", barcode: "4870001234570", price: 25000, stock: { "Filial 1": 34, "Filial 2": 28, "Filial 3": 45 }, category: "Qisqichlar" },
    { id: 5, name: "M5 qisqich", barcode: "4870001234571", price: 30000, stock: { "Filial 1": 12, "Filial 2": 8, "Filial 3": 19 }, category: "Qisqichlar" },
    { id: 6, name: "M6 qisqich", barcode: "4870001234572", price: 35000, stock: { "Filial 1": 3, "Filial 2": 7, "Filial 3": 11 }, category: "Qisqichlar" },
    { id: 7, name: "M8 qisqich", barcode: "4870001234573", price: 40000, stock: { "Filial 1": 56, "Filial 2": 42, "Filial 3": 68 }, category: "Qisqichlar" },
    { id: 8, name: "M10 qisqich", barcode: "4870001234574", price: 45000, stock: { "Filial 1": 29, "Filial 2": 18, "Filial 3": 35 }, category: "Qisqichlar" },
    { id: 9, name: "Pompa 1HP", barcode: "4870002234567", price: 850000, stock: { "Filial 1": 8, "Filial 2": 5, "Filial 3": 12 }, category: "Pompalar" },
    { id: 10, name: "Pompa 2HP", barcode: "4870002234568", price: 1200000, stock: { "Filial 1": 5, "Filial 2": 3, "Filial 3": 7 }, category: "Pompalar" },
  ]);

  // Debts state - faqat biz bergan qarzlar
  const [debts, setDebts] = useState([
    { 
      id: 1,
      customerName: "Bobur Akmalov",
      phone: "998901234567",
      productsList: [
        { id: 1, name: "M1 qisqich", quantity: 3, price: 15000 }
      ],
      totalAmount: 45000,
      remainingAmount: 45000,
      givenDate: "2025-10-24",
      dueDate: "2025-11-24",
      branch: "Filial 1",
      seller: {
        id: 1,
        name: "Alisher Karimov"
      },
      status: "active", // active, paid, overdue
      payments: [], // to'lovlar tarixi
      note: "" // qo'shimcha izoh
    }
  ]);

  // Branches list
  const branches = ["Filial 1", "Filial 2", "Filial 3"];

  // All branches data
  const [allBranchesData, setAllBranchesData] = useState([
    { 
      id: 1, 
      name: "Filial 1", 
      address: "Toshkent sh., Chilonzor tumani",
      phone: "+998901234567",
      todaySales: 2450000,
      todayCount: 23,
      employeeCount: 3,
      rating: 4.5,
      manager: "Abdulaziz"
    },
    { 
      id: 2, 
      name: "Filial 2", 
      address: "Toshkent sh., Yunusobod tumani",
      phone: "+998902345678",
      todaySales: 3200000,
      todayCount: 31,
      employeeCount: 2,
      rating: 4.7,
      manager: "Jasur Tursunov"
    },
    { 
      id: 3, 
      name: "Filial 3", 
      address: "Toshkent sh., Sergeli tumani",
      phone: "+998903456789",
      todaySales: 1850000,
      todayCount: 18,
      employeeCount: 1,
      rating: 4.3,
      manager: "Aziz Yuldoshev"
    },
  ]);

  // Employees state
  const [employees, setEmployees] = useState([
    { 
      id: 1, 
      name: 'Alisher Karimov', 
      phone: '998901234567', 
      password: 'demo123',
      branch: 'Filial 1', 
      role: 'Sotuvchi', 
      sales: 1250000, 
      salesCount: 12,
      active: true
    },
    { 
      id: 2, 
      name: 'Abdulaziz', 
      phone: '998907654321', 
      password: 'admin123',
      branch: 'Admin',
      role: 'Administrator', 
      sales: 0, 
      salesCount: 0,
      active: true
    },
    { 
      id: 3, 
      name: 'Jasur Tursunov', 
      phone: '998909876543', 
      password: 'seller123',
      branch: 'Filial 2', 
      role: 'Sotuvchi', 
      sales: 1850000, 
      salesCount: 18,
      active: true
    },
    { 
      id: 4, 
      name: 'Dilnoza Raximova', 
      phone: '998901112233', 
      password: 'seller456',
      branch: 'Filial 2', 
      role: 'Sotuvchi', 
      sales: 980000, 
      salesCount: 9,
      active: true
    },
    { 
      id: 5, 
      name: 'Aziz Yuldoshev', 
      phone: '998905556677', 
      password: 'seller789',
      branch: 'Filial 3', 
      role: 'Sotuvchi', 
      sales: 720000, 
      salesCount: 8,
      active: true
    },
  ]);

  const demoUsers = employees.filter(emp => emp.active);

  // ============================================
  // AUTHENTICATION
  // ============================================
  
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
        
        if (user.role === 'Administrator') {
          setCurrentView('admin-dashboard');
        } else {
          setSelectedBranch(user.branch);
          setCurrentView('dashboard');
        }
      } else {
        setLoginError('Telefon raqam yoki parol noto\'g\'ri');
      }
      setIsLoading(false);
    }, 1000);
  };

  const quickLogin = () => {
    setPhone('998907654321');
    setPassword('admin123');
    setLoginError('');
  };

  const handleLogout = () => {
    Alert.alert(
      'Chiqish',
      'Tizimdan chiqmoqchimisiz?',
      [
        { text: 'Yo\'q', style: 'cancel' },
        { 
          text: 'Ha', 
          onPress: () => {
            setCurrentUser(null);
            setCurrentView('login');
            setPhone('');
            setPassword('');
            setCart([]);
          }
        },
      ]
    );
  };

  // ============================================
  // NAVIGATION
  // ============================================
  
  const handleNavigate = (view) => {
    if (currentUser?.role !== 'Administrator') {
      Alert.alert('Ruxsat yo\'q', 'Bu sahifaga faqat Admin kirishi mumkin');
      return;
    }
    setCurrentView(view);
  };

  // ============================================
  // CART MANAGEMENT
  // ============================================
  
  const addToCart = (product) => {
    const availableStock = product.stock[selectedBranch];
    const existing = cart.find(item => item.id === product.id);
    const currentQuantity = existing ? existing.quantity : 0;

    if (currentQuantity >= availableStock) {
      Alert.alert('Omborda yetarli emas', `Faqat ${availableStock} dona mavjud`);
      return;
    }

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
    const product = products.find(p => p.id === productId);
    const availableStock = product.stock[selectedBranch];

    setCart(cart.map(item => {
      if (item.id === productId) {
        const newQuantity = item.quantity + delta;
        
        if (newQuantity > availableStock) {
          Alert.alert('Omborda yetarli emas', `Faqat ${availableStock} dona mavjud`);
          return item;
        }
        
        if (newQuantity <= 0) {
          return null;
        }
        
        return { ...item, quantity: newQuantity };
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
    if (cart.length === 0) {
      Alert.alert('Xatolik', 'Savat bo\'sh');
      return;
    }

    const saleAmount = getTotal();
    
    setAllBranchesData(prev => prev.map(branch => 
      branch.name === selectedBranch 
        ? { 
            ...branch, 
            todaySales: branch.todaySales + saleAmount, 
            todayCount: branch.todayCount + 1 
          }
        : branch
    ));

    setProducts(prev => prev.map(product => {
      const cartItem = cart.find(item => item.id === product.id);
      if (cartItem) {
        return {
          ...product,
          stock: {
            ...product.stock,
            [selectedBranch]: product.stock[selectedBranch] - cartItem.quantity
          }
        };
      }
      return product;
    }));

    if (currentUser && currentUser.role === 'Sotuvchi') {
      setEmployees(prev => prev.map(emp => 
        emp.id === currentUser.id
          ? { 
              ...emp, 
              sales: emp.sales + saleAmount, 
              salesCount: emp.salesCount + cart.length 
            }
          : emp
      ));
    }
    
    setCart([]);
    Alert.alert(
      'Muvaffaqiyatli!', 
      `Sotuv yakunlandi: ${saleAmount.toLocaleString()} so'm`,
      [{ text: 'OK', onPress: () => setCurrentView('dashboard') }]
    );
  };

  // ============================================
  // ADMIN - PRODUCT MANAGEMENT
  // ============================================
  
  const handleAddProduct = (newProduct) => {
    if (currentUser?.role !== 'Administrator') {
      Alert.alert('Ruxsat yo\'q', 'Faqat Admin mahsulot qo\'shishi mumkin');
      return;
    }

    const productWithId = {
      ...newProduct,
      id: Math.max(...products.map(p => p.id), 0) + 1,
    };
    setProducts([...products, productWithId]);
    Alert.alert('Muvaffaqiyatli!', 'Mahsulot qo\'shildi');
  };

  const handleUpdateProduct = (updatedProduct) => {
    if (currentUser?.role !== 'Administrator') {
      Alert.alert('Ruxsat yo\'q', 'Faqat Admin mahsulotni yangilashi mumkin');
      return;
    }

    setProducts(products.map(p => 
      p.id === updatedProduct.id ? updatedProduct : p
    ));
    Alert.alert('Muvaffaqiyatli!', 'Mahsulot yangilandi');
  };

  const handleDeleteProduct = (productId) => {
    if (currentUser?.role !== 'Administrator') {
      Alert.alert('Ruxsat yo\'q', 'Faqat Admin mahsulotni o\'chirishi mumkin');
      return;
    }

    Alert.alert(
      'Tasdiqlash',
      'Bu mahsulotni o\'chirmoqchimisiz?',
      [
        { text: 'Yo\'q', style: 'cancel' },
        { 
          text: 'Ha, o\'chirish', 
          style: 'destructive',
          onPress: () => {
            setProducts(products.filter(p => p.id !== productId));
            Alert.alert('Muvaffaqiyatli!', 'Mahsulot o\'chirildi');
          }
        },
      ]
    );
  };

  // ============================================
  // ADMIN - EMPLOYEE MANAGEMENT
  // ============================================
  
  const handleAddEmployee = (newEmployee) => {
    if (currentUser?.role !== 'Administrator') {
      Alert.alert('Ruxsat yo\'q', 'Faqat Admin xodim qo\'shishi mumkin');
      return;
    }

    const employeeWithId = {
      ...newEmployee,
      id: Math.max(...employees.map(e => e.id), 0) + 1,
      sales: 0,
      salesCount: 0,
      active: true,
    };
    setEmployees([...employees, employeeWithId]);
    
    if (newEmployee.branch !== 'Admin') {
      setAllBranchesData(prev => prev.map(branch => 
        branch.name === newEmployee.branch 
          ? { ...branch, employeeCount: branch.employeeCount + 1 }
          : branch
      ));
    }
    
    Alert.alert('Muvaffaqiyatli!', 'Xodim qo\'shildi');
  };

  const handleUpdateEmployee = (updatedEmployee) => {
    if (currentUser?.role !== 'Administrator') {
      Alert.alert('Ruxsat yo\'q', 'Faqat Admin xodim ma\'lumotlarini yangilashi mumkin');
      return;
    }

    const oldEmployee = employees.find(e => e.id === updatedEmployee.id);
    
    setEmployees(employees.map(e => 
      e.id === updatedEmployee.id ? updatedEmployee : e
    ));
    
    if (oldEmployee.branch !== updatedEmployee.branch) {
      setAllBranchesData(prev => prev.map(branch => {
        if (branch.name === oldEmployee.branch && oldEmployee.branch !== 'Admin') {
          return { ...branch, employeeCount: branch.employeeCount - 1 };
        }
        if (branch.name === updatedEmployee.branch && updatedEmployee.branch !== 'Admin') {
          return { ...branch, employeeCount: branch.employeeCount + 1 };
        }
        return branch;
      }));
    }
    
    Alert.alert('Muvaffaqiyatli!', 'Xodim ma\'lumotlari yangilandi');
  };

  const handleDeleteEmployee = (employeeId) => {
    if (currentUser?.role !== 'Administrator') {
      Alert.alert('Ruxsat yo\'q', 'Faqat Admin xodimni o\'chirishi mumkin');
      return;
    }

    const employee = employees.find(e => e.id === employeeId);
    
    if (employee.id === currentUser.id) {
      Alert.alert('Xatolik', 'O\'zingizni o\'chira olmaysiz');
      return;
    }

    Alert.alert(
      'Tasdiqlash',
      'Bu xodimni o\'chirmoqchimisiz?',
      [
        { text: 'Yo\'q', style: 'cancel' },
        { 
          text: 'Ha, o\'chirish', 
          style: 'destructive',
          onPress: () => {
            setEmployees(employees.filter(e => e.id !== employeeId));
            
            if (employee.branch !== 'Admin') {
              setAllBranchesData(prev => prev.map(branch => 
                branch.name === employee.branch 
                  ? { ...branch, employeeCount: branch.employeeCount - 1 }
                  : branch
              ));
            }
            
            Alert.alert('Muvaffaqiyatli!', 'Xodim o\'chirildi');
          }
        },
      ]
    );
  };

  // ============================================
  // ADMIN - BRANCH MANAGEMENT 🆕
  // ============================================
  
  const handleAddBranch = (newBranch) => {
    if (currentUser?.role !== 'Administrator') {
      Alert.alert('Ruxsat yo\'q', 'Faqat Admin filial qo\'shishi mumkin');
      return;
    }

    const branchWithId = {
      ...newBranch,
      id: Math.max(...allBranchesData.map(b => b.id), 0) + 1,
      todaySales: 0,
      todayCount: 0,
      employeeCount: 0,
      rating: 4.0,
    };
    
    setAllBranchesData([...allBranchesData, branchWithId]);
    
    // Add branch to products stock
    setProducts(prev => prev.map(product => ({
      ...product,
      stock: {
        ...product.stock,
        [branchWithId.name]: 0
      }
    })));
    
    Alert.alert('Muvaffaqiyatli!', 'Filial qo\'shildi');
  };

  const handleUpdateBranch = (updatedBranch) => {
    if (currentUser?.role !== 'Administrator') {
      Alert.alert('Ruxsat yo\'q', 'Faqat Admin filialni yangilashi mumkin');
      return;
    }

    setAllBranchesData(allBranchesData.map(b => 
      b.id === updatedBranch.id ? updatedBranch : b
    ));
    Alert.alert('Muvaffaqiyatli!', 'Filial yangilandi');
  };

  const handleDeleteBranch = (branchId) => {
    if (currentUser?.role !== 'Administrator') {
      Alert.alert('Ruxsat yo\'q', 'Faqat Admin filialni o\'chirishi mumkin');
      return;
    }

    const branch = allBranchesData.find(b => b.id === branchId);
    
    Alert.alert(
      'Tasdiqlash',
      `${branch.name}ni o'chirmoqchimisiz?`,
      [
        { text: 'Yo\'q', style: 'cancel' },
        { 
          text: 'Ha, o\'chirish', 
          style: 'destructive',
          onPress: () => {
            setAllBranchesData(allBranchesData.filter(b => b.id !== branchId));
            Alert.alert('Muvaffaqiyatli!', 'Filial o\'chirildi');
          }
        },
      ]
    );
  };

  // ============================================
  // ADMIN - WAREHOUSE MANAGEMENT 🆕
  // ============================================
  
  const handleUpdateStock = ({ productId, branch, quantity, type }) => {
    if (currentUser?.role !== 'Administrator') {
      Alert.alert('Ruxsat yo\'q', 'Faqat Admin stock yangilashi mumkin');
      return;
    }

    setProducts(prev => prev.map(p => {
      if (p.id === productId) {
        const currentStock = p.stock[branch] || 0;
        const newStock = type === 'add' 
          ? currentStock + quantity 
          : Math.max(0, currentStock - quantity);
        
        return {
          ...p,
          stock: {
            ...p.stock,
            [branch]: newStock
          }
        };
      }
      return p;
    }));

    Alert.alert('Muvaffaqiyatli!', 'Stock yangilandi');
  };

  const handleTransferStock = ({ productId, fromBranch, toBranch, quantity }) => {
    if (currentUser?.role !== 'Administrator') {
      Alert.alert('Ruxsat yo\'q', 'Faqat Admin stock ko\'chirishi mumkin');
      return;
    }

    setProducts(prev => prev.map(p => {
      if (p.id === productId) {
        return {
          ...p,
          stock: {
            ...p.stock,
            [fromBranch]: p.stock[fromBranch] - quantity,
            [toBranch]: (p.stock[toBranch] || 0) + quantity
          }
        };
      }
      return p;
    }));

    Alert.alert('Muvaffaqiyatli!', 'Stock ko\'chirildi');
  };

  // ============================================
  // DEBT MANAGEMENT
  // ============================================
  
  const handleAddDebt = (newDebt) => {
    const debtWithId = {
      ...newDebt,
      id: Math.max(...debts.map(d => d.id), 0) + 1,
      givenDate: new Date().toISOString().split('T')[0],
      remainingAmount: newDebt.totalAmount,
      status: 'active',
      payments: []
    };
    
    setDebts([...debts, debtWithId]);
    
    // Mahsulot qoldig'ini kamaytirish
    setProducts(prev => prev.map(product => {
      const debtProduct = newDebt.productsList.find(p => p.id === product.id);
      if (debtProduct) {
        return {
          ...product,
          stock: {
            ...product.stock,
            [newDebt.branch]: product.stock[newDebt.branch] - debtProduct.quantity
          }
        };
      }
      return product;
    }));

    Alert.alert('Muvaffaqiyatli!', 'Yangi qarz qo\'shildi');
  };

  const handlePayDebt = (debtId, paymentAmount) => {
    setDebts(prev => prev.map(debt => {
      if (debt.id === debtId) {
        const newRemainingAmount = debt.remainingAmount - paymentAmount;
        const newPayment = {
          id: debt.payments.length + 1,
          amount: paymentAmount,
          date: new Date().toISOString().split('T')[0]
        };
        
        return {
          ...debt,
          remainingAmount: newRemainingAmount,
          status: newRemainingAmount <= 0 ? 'paid' : 'active',
          payments: [...debt.payments, newPayment]
        };
      }
      return debt;
    }));
    
    Alert.alert('Muvaffaqiyatli!', 'To\'lov amalga oshirildi');
  };

  // ============================================
  // SCREEN RENDERING
  // ============================================
  
  // Admin dashboard period state
  const [adminPeriod, setAdminPeriod] = useState('today');

  // Calculate period data based on selected period
  const calculatePeriodData = (period) => {
    const sales = allBranchesData.reduce((sum, branch) => {
      switch (period) {
        case 'today':
          return sum + (branch.todaySales || 0);
        case 'week':
          return sum + (branch.weekSales || branch.todaySales * 7 || 0);
        case 'month':
          return sum + (branch.monthSales || branch.todaySales * 30 || 0);
        default:
          return sum;
      }
    }, 0);

    const count = allBranchesData.reduce((sum, branch) => {
      switch (period) {
        case 'today':
          return sum + (branch.todayCount || 0);
        case 'week':
          return sum + (branch.weekCount || branch.todayCount * 7 || 0);
        case 'month':
          return sum + (branch.monthCount || branch.todayCount * 30 || 0);
        default:
          return sum;
      }
    }, 0);

    return { sales, count };
  };

  // ADMIN DASHBOARD
  if (currentView === 'admin-dashboard') {
    if (currentUser?.role !== 'Administrator') {
      Alert.alert('Ruxsat yo\'q', 'Bu sahifaga faqat Admin kirishi mumkin');
      setCurrentView('login');
      return null;
    }

    const periodData = calculatePeriodData(adminPeriod);

    return (
      <>
        <StatusBar style="dark" />
        <AdminDashboard
          currentUser={currentUser}
          allBranchesData={allBranchesData}
          employees={employees}
          products={products}
          selectedPeriod={adminPeriod}
          onPeriodChange={setAdminPeriod}
          periodData={periodData}
          onLogout={handleLogout}
          onNavigate={handleNavigate}
        />
      </>
    );
  }

  // PRODUCTS MANAGEMENT
  if (currentView === 'products') {
    if (currentUser?.role !== 'Administrator') {
      Alert.alert('Ruxsat yo\'q', 'Bu sahifaga faqat Admin kirishi mumkin');
      setCurrentView('admin-dashboard');
      return null;
    }

    return (
      <>
        <StatusBar style="dark" />
        <ProductsManagement
          products={products}
          branches={branches}
          onBack={() => setCurrentView('admin-dashboard')}
          onAddProduct={handleAddProduct}
          onUpdateProduct={handleUpdateProduct}
          onDeleteProduct={handleDeleteProduct}
        />
      </>
    );
  }

  // EMPLOYEES MANAGEMENT
  if (currentView === 'employees') {
    if (currentUser?.role !== 'Administrator') {
      Alert.alert('Ruxsat yo\'q', 'Bu sahifaga faqat Admin kirishi mumkin');
      setCurrentView('admin-dashboard');
      return null;
    }

    return (
      <>
        <StatusBar style="dark" />
        <EmployeesManagement
          employees={employees}
          branches={['Admin', ...branches]}
          onBack={() => setCurrentView('admin-dashboard')}
          onAddEmployee={handleAddEmployee}
          onUpdateEmployee={handleUpdateEmployee}
          onDeleteEmployee={handleDeleteEmployee}
        />
      </>
    );
  }

  // BRANCHES MANAGEMENT 🆕
  if (currentView === 'branches') {
    if (currentUser?.role !== 'Administrator') {
      Alert.alert('Ruxsat yo\'q', 'Bu sahifaga faqat Admin kirishi mumkin');
      setCurrentView('admin-dashboard');
      return null;
    }

    return (
      <>
        <StatusBar style="dark" />
        <BranchesManagement
          branches={allBranchesData}
          onBack={() => setCurrentView('admin-dashboard')}
          onAddBranch={handleAddBranch}
          onUpdateBranch={handleUpdateBranch}
          onDeleteBranch={handleDeleteBranch}
        />
      </>
    );
  }

  // REPORTS 🆕
  if (currentView === 'reports') {
    if (currentUser?.role !== 'Administrator') {
      Alert.alert('Ruxsat yo\'q', 'Bu sahifaga faqat Admin kirishi mumkin');
      setCurrentView('admin-dashboard');
      return null;
    }

    return (
      <>
        <StatusBar style="dark" />
        <ReportsScreen
          branches={allBranchesData}
          employees={employees}
          products={products}
          salesHistory={[]}
          debts={debts}  
          onBack={() => setCurrentView('admin-dashboard')}
        />
      </>
    );
  }

  // WAREHOUSE 🆕
  if (currentView === 'warehouse') {
    if (currentUser?.role !== 'Administrator') {
      Alert.alert('Ruxsat yo\'q', 'Bu sahifaga faqat Admin kirishi mumkin');
      setCurrentView('admin-dashboard');
      return null;
    }

    return (
      <>
        <StatusBar style="dark" />
        <WarehouseScreen
          products={products}
          branches={branches}
          onBack={() => setCurrentView('admin-dashboard')}
          onUpdateStock={handleUpdateStock}
          onTransferStock={handleTransferStock}
        />
      </>
    );
  }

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

            <View style={styles.loginCard}>
              <Text style={styles.welcomeText}>Xush kelibsiz!</Text>
              <Text style={styles.loginSubtext}>Tizimga kirish uchun ma'lumotlaringizni kiriting</Text>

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

              {loginError ? (
                <View style={styles.errorContainer}>
                  <Text style={styles.errorIcon}>⚠️</Text>
                  <Text style={styles.errorText}>{loginError}</Text>
                </View>
              ) : null}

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

            <View style={styles.demoSection}>
              <View style={styles.divider}>
                <View style={styles.dividerLine} />
                <Text style={styles.dividerText}>yoki</Text>
                <View style={styles.dividerLine} />
              </View>

              <TouchableOpacity style={styles.demoButton} onPress={quickLogin}>
                <Text style={styles.demoButtonIcon}>⚡</Text>
                <Text style={styles.demoButtonText}>Admin Hisobga Kirish</Text>
              </TouchableOpacity>

              <View style={styles.demoCredentials}>
                <Text style={styles.demoCredentialLabel}>💼 Admin hisobi:</Text>
                <Text style={styles.demoCredentialText}>📱 998907654321 / admin123</Text>
                <Text style={styles.demoCredentialLabel}>👤 Sotuvchi hisobi:</Text>
                <Text style={styles.demoCredentialText}>📱 998901234567 / demo123</Text>
              </View>
            </View>
          </ScrollView>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    );
  }

  // DASHBOARD SCREEN (Sotuvchi)
  if (currentView === 'dashboard') {
    const branchData = allBranchesData.find(b => b.name === selectedBranch);
    
    return (
      <>
        <StatusBar style="dark" />
        <DashboardScreen
          currentUser={currentUser}
          selectedBranch={selectedBranch}
          setSelectedBranch={setSelectedBranch}
          todaySales={branchData?.todaySales || 0}
          todayCount={branchData?.todayCount || 0}
          products={products}
          branches={[selectedBranch]}
          onLogout={handleLogout}
          onNewSale={() => setCurrentView('sale')}
          onSettings={() => Alert.alert('Sozlamalar', 'Tez orada...')}
        />
      </>
    );
  }

  // SALE SCREEN
  if (currentView === 'sale') {
    return (
      <>
        <StatusBar style="dark" />
        <SaleScreen
          selectedBranch={selectedBranch}
          cart={cart}
          products={products}
          onBack={() => setCurrentView('dashboard')}
          onAddToCart={addToCart}
          onUpdateQuantity={updateQuantity}
          onRemoveFromCart={removeFromCart}
          onCompleteSale={completeSale}
          getTotal={getTotal}
        />
      </>
    );
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <StatusBar style="dark" />
      <Text>Loading...</Text>
    </KeyboardAvoidingView>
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
    backgroundColor: '#0150d1',
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    padding: 10,
    shadowColor: '#0150d1',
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
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
    marginBottom: 24,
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
    padding: 0,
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
    backgroundColor: '#0150d1',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    marginTop: 8,
    shadowColor: '#0150d1',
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
    fontSize: 13,
    fontWeight: '600',
    color: '#1E40AF',
    marginTop: 8,
    marginBottom: 4,
  },
  demoCredentialText: {
    fontSize: 13,
    color: '#1E40AF',
    marginLeft: 8,
  },
});