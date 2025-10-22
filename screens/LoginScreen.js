// screens/LoginScreen.js
import { useState } from 'react';
import {
    ActivityIndicator,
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

const LoginScreen = ({ onLogin }) => {
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [focusedInput, setFocusedInput] = useState(null);

  const demoUsers = [
    { phone: '998901234567', password: 'demo123', name: 'Alisher Karimov', role: 'Sotuvchi' },
    { phone: '998907654321', password: 'admin123', name: 'Nodira Saidova', role: 'Administrator' }
  ];

  // Telefon formatini tekshirish
  const formatPhone = (text) => {
    // Faqat raqamlarni qoldirish
    const cleaned = text.replace(/\D/g, '');
    
    // 998 bilan boshlansa, 12 raqamgacha ruxsat berish
    if (cleaned.startsWith('998')) {
      return cleaned.slice(0, 12);
    }
    // Boshqa holatlarda 9 raqamgacha
    return cleaned.slice(0, 9);
  };

  const handlePhoneChange = (text) => {
    const formatted = formatPhone(text);
    setPhone(formatted);
    setLoginError('');
  };

  const validatePhone = () => {
    const cleaned = phone.replace(/\D/g, '');
    if (cleaned.length < 9) {
      setLoginError('Telefon raqam noto\'g\'ri formatda');
      return false;
    }
    return true;
  };

  const handleLogin = () => {
    // Validate
    if (!validatePhone()) return;
    if (password.length < 3) {
      setLoginError('Parol juda qisqa');
      return;
    }

    setLoginError('');
    setIsLoading(true);
    
    // Keyboard yopish
    Keyboard.dismiss();

    // Simulate API call
    setTimeout(() => {
      const cleanPhone = phone.replace(/\D/g, '');
      const user = demoUsers.find(u => u.phone === cleanPhone && u.password === password);
      
      if (user) {
        onLogin(user);
      } else {
        setLoginError('Telefon raqam yoki parol noto\'g\'ri');
        setIsLoading(false);
      }
    }, 1000);
  };

  const quickLogin = () => {
    setPhone('998901234567');
    setPassword('demo123');
    setLoginError('');
  };

  const dismissKeyboard = () => {
    Keyboard.dismiss();
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <TouchableWithoutFeedback onPress={dismissKeyboard}>
        <ScrollView 
          contentContainerStyle={styles.scrollContainer}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Logo Section */}
          <View style={styles.logoSection}>
            <View style={styles.logoContainer}>
              <Text style={styles.logoEmoji}>📦</Text>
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
              <View style={[
                styles.inputWrapper,
                focusedInput === 'phone' && styles.inputWrapperFocused,
                loginError && phone.length > 0 && styles.inputWrapperError
              ]}>
                <Text style={styles.inputPrefix}>+</Text>
                <TextInput
                  style={styles.input}
                  placeholder="998 90 123 45 67"
                  value={phone}
                  onChangeText={handlePhoneChange}
                  onFocus={() => setFocusedInput('phone')}
                  onBlur={() => setFocusedInput(null)}
                  keyboardType="phone-pad"
                  maxLength={12}
                  autoComplete="tel"
                />
              </View>
              {phone.length > 0 && phone.length < 9 && (
                <Text style={styles.helperText}>Minimum 9 raqam kiriting</Text>
              )}
            </View>

            {/* Password Input */}
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Parol</Text>
              <View style={[
                styles.inputWrapper,
                focusedInput === 'password' && styles.inputWrapperFocused
              ]}>
                <Text style={styles.inputPrefix}>🔒</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Parolingizni kiriting"
                  value={password}
                  onChangeText={(text) => {
                    setPassword(text);
                    setLoginError('');
                  }}
                  onFocus={() => setFocusedInput('password')}
                  onBlur={() => setFocusedInput(null)}
                  secureTextEntry={!showPassword}
                  autoComplete="password"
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
              activeOpacity={0.8}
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

            {/* Forgot Password */}
            <TouchableOpacity style={styles.forgotButton}>
              <Text style={styles.forgotText}>Parolni unutdingizmi?</Text>
            </TouchableOpacity>
          </View>

          {/* Demo Section */}
          <View style={styles.demoSection}>
            <View style={styles.divider}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>yoki</Text>
              <View style={styles.dividerLine} />
            </View>

            <TouchableOpacity
              style={styles.demoButton}
              onPress={quickLogin}
              activeOpacity={0.7}
            >
              <Text style={styles.demoButtonIcon}>⚡</Text>
              <Text style={styles.demoButtonText}>Demo Hisobga Kirish</Text>
            </TouchableOpacity>

            <View style={styles.demoCredentials}>
              <Text style={styles.demoCredentialLabel}>Demo hisoblar:</Text>
              <View style={styles.demoCredentialRow}>
                <Text style={styles.demoCredentialIcon}>👤</Text>
                <Text style={styles.demoCredentialText}>998901234567 / demo123</Text>
              </View>
              <View style={styles.demoCredentialRow}>
                <Text style={styles.demoCredentialIcon}>👤</Text>
                <Text style={styles.demoCredentialText}>998907654321 / admin123</Text>
              </View>
            </View>
          </View>

          {/* Footer */}
          <View style={styles.footer}>
            <Text style={styles.footerText}>© 2025 UDDA</Text>
            <Text style={styles.footerSubtext}>Barcha huquqlar himoyalangan</Text>
          </View>
        </ScrollView>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
};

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
  logoContainer: {
    width: 100,
    height: 100,
    backgroundColor: '#10B981',
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  logoEmoji: {
    fontSize: 50,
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
  inputWrapperFocused: {
    borderColor: '#10B981',
    backgroundColor: 'white',
  },
  inputWrapperError: {
    borderColor: '#EF4444',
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
  helperText: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 4,
    marginLeft: 4,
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
    backgroundColor: '#10B981',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    marginTop: 8,
    shadowColor: '#10B981',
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
  forgotButton: {
    alignItems: 'center',
    paddingVertical: 12,
    marginTop: 8,
  },
  forgotText: {
    color: '#3B82F6',
    fontSize: 14,
    fontWeight: '600',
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
  demoCredentialRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
  },
  demoCredentialIcon: {
    fontSize: 14,
    marginRight: 8,
  },
  demoCredentialText: {
    fontSize: 13,
    color: '#1E40AF',
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
  },
  footer: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  footerText: {
    fontSize: 13,
    color: '#6B7280',
    fontWeight: '500',
  },
  footerSubtext: {
    fontSize: 11,
    color: '#9CA3AF',
    marginTop: 4,
  },
});

export default LoginScreen;