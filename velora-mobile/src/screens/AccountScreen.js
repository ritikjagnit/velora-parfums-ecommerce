import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Heart, LogOut, Package } from 'lucide-react-native';
import { COLORS } from '../theme/tokens';
import { useAuth } from '../context/AuthContext';

export default function AccountScreen({ navigation }) {
  const { user, isAuthenticated, login, register, logout } = useAuth();
  const [isRegister, setIsRegister] = useState(false);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async () => {
    setBusy(true);
    try {
      if (isRegister) {
        await register({ fullName, email, password });
      } else {
        await login(email, password);
      }
    } catch (e) {
      Alert.alert('Authentication Failed', e.response?.data?.message || 'Check your credentials and backend URL.');
    } finally {
      setBusy(false);
    }
  };

  if (isAuthenticated) {
    return (
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        <View style={styles.profileCard}>
          <Text style={styles.eyebrow}>VELORA MEMBER</Text>
          <Text style={styles.name}>{user.fullName}</Text>
          <Text style={styles.email}>{user.email}</Text>
        </View>

        <TouchableOpacity onPress={() => navigation.navigate('Orders')} style={styles.menuItem}>
          <Package size={18} color={COLORS.burgundy} />
          <Text style={styles.menuText}>My Orders</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigation.navigate('Wishlist')} style={styles.menuItem}>
          <Heart size={18} color={COLORS.burgundy} />
          <Text style={styles.menuText}>Saved Wishlist</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={logout} style={[styles.menuItem, { borderColor: 'rgba(74,20,36,0.25)' }]}>
          <LogOut size={18} color={COLORS.burgundy} />
          <Text style={[styles.menuText, { color: COLORS.burgundy }]}>Sign Out</Text>
        </TouchableOpacity>
      </ScrollView>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.eyebrow}>{isRegister ? 'JOIN VELORA' : 'WELCOME BACK'}</Text>
      <Text style={styles.heading}>{isRegister ? 'Create Account' : 'Sign In'}</Text>

      {isRegister && (
        <TextInput placeholder="Full Name" value={fullName} onChangeText={setFullName} style={styles.input} />
      )}
      <TextInput placeholder="Email" autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={setEmail} style={styles.input} />
      <TextInput placeholder="Password" secureTextEntry value={password} onChangeText={setPassword} style={styles.input} />

      <TouchableOpacity disabled={busy} onPress={handleSubmit} style={styles.btn}>
        <Text style={styles.btnText}>{busy ? 'Please wait...' : isRegister ? 'Create Account' : 'Sign In'}</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => setIsRegister((v) => !v)} style={styles.switchBtn}>
        <Text style={styles.switchText}>
          {isRegister ? 'Already have an account? Sign In' : 'New to VELORA? Create Account'}
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.ivory },
  content: { padding: 20, gap: 12 },
  eyebrow: { fontSize: 11, letterSpacing: 1.8, color: COLORS.burgundy, fontWeight: '700' },
  heading: { fontSize: 32, fontWeight: '500', color: COLORS.charcoal, marginBottom: 8 },
  input: {
    backgroundColor: COLORS.white,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  btn: { marginTop: 8, backgroundColor: COLORS.burgundy, paddingVertical: 15, borderRadius: 28, alignItems: 'center' },
  btnText: { color: COLORS.ivory, fontSize: 12, fontWeight: '700', letterSpacing: 1.4, textTransform: 'uppercase' },
  switchBtn: { alignItems: 'center', paddingVertical: 10 },
  switchText: { fontSize: 13, color: COLORS.burgundy, fontWeight: '600' },
  profileCard: { backgroundColor: COLORS.white, borderRadius: 20, padding: 20, borderWidth: 1, borderColor: COLORS.border, marginBottom: 6 },
  name: { fontSize: 24, fontWeight: '600', color: COLORS.charcoal, marginTop: 4 },
  email: { fontSize: 13, color: COLORS.charcoalMuted, marginTop: 2 },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  menuText: { fontSize: 15, fontWeight: '600', color: COLORS.charcoal },
});
