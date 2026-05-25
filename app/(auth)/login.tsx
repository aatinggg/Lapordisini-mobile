import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { getSavedEmail, login } from '@/services/auth.service';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);

  // Isi email jika sebelumnya "ingat saya" diaktifkan
  useEffect(() => {
    getSavedEmail().then((saved) => {
      if (saved) {
        setEmail(saved);
        setRememberMe(true);
      }
    });
  }, []);

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Perhatian', 'Email dan password wajib diisi.');
      return;
    }

    setLoading(true);
    try {
      await login({ email: email.trim(), password, rememberMe });
      // Navigasi ke halaman utama setelah login berhasil
      router.replace('/(tabs)');
    } catch (err: any) {
      const message =
        err?.response?.data?.message ?? 'Login gagal. Periksa email dan password Anda.';
      Alert.alert('Login Gagal', message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* ── Panel Kiri (Branding) ── */}
          <View style={styles.brandPanel}>
            <View style={styles.brandOverlay} />
            <View style={styles.brandContent}>
              <View style={styles.logoBox}>
                <Ionicons name="briefcase" size={28} color="#fff" />
              </View>
              <Text style={styles.brandTitle}>Lapordisini</Text>
              <Text style={styles.brandDesc}>
                Platform digital pengaduan warga untuk lingkungan RW yang lebih nyaman, aman, dan
                responsif.
              </Text>
              <View style={styles.avatarRow}>
                {['A', 'S', 'B', 'R'].map((letter, i) => (
                  <View key={i} style={[styles.avatar, { backgroundColor: AVATAR_COLORS[i] }]}>
                    <Text style={styles.avatarText}>{letter}</Text>
                  </View>
                ))}
                <View style={styles.statsBox}>
                  <Text style={styles.statsNumber}>5,230+</Text>
                  <Text style={styles.statsLabel}>Warga Aktif</Text>
                </View>
              </View>
            </View>
          </View>

          {/* ── Panel Kanan (Form) ── */}
          <View style={styles.formPanel}>
            <Text style={styles.formTitle}>Selamat Datang Kembali</Text>
            <Text style={styles.formSubtitle}>Masuk ke akun Anda untuk melanjutkan</Text>

            {/* Email */}
            <Text style={styles.label}>Email</Text>
            <View style={styles.inputWrapper}>
              <Ionicons name="mail-outline" size={18} color="#9CA3AF" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="nama@email.com"
                placeholderTextColor="#9CA3AF"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                value={email}
                onChangeText={setEmail}
              />
            </View>

            {/* Password */}
            <Text style={styles.label}>Password</Text>
            <View style={styles.inputWrapper}>
              <Ionicons name="lock-closed-outline" size={18} color="#9CA3AF" style={styles.inputIcon} />
              <TextInput
                style={[styles.input, styles.inputFlex]}
                placeholder="Masukkan password"
                placeholderTextColor="#9CA3AF"
                secureTextEntry={!showPassword}
                value={password}
                onChangeText={setPassword}
              />
              <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeBtn}>
                <Ionicons
                  name={showPassword ? 'eye-outline' : 'eye-off-outline'}
                  size={18}
                  color="#9CA3AF"
                />
              </TouchableOpacity>
            </View>

            {/* Remember Me & Lupa Password */}
            <View style={styles.rememberRow}>
              <TouchableOpacity
                style={styles.checkboxRow}
                onPress={() => setRememberMe(!rememberMe)}
                activeOpacity={0.7}
              >
                <View style={[styles.checkbox, rememberMe && styles.checkboxChecked]}>
                  {rememberMe && <Ionicons name="checkmark" size={12} color="#fff" />}
                </View>
                <Text style={styles.rememberText}>Ingat saya</Text>
              </TouchableOpacity>
              <TouchableOpacity>
                <Text style={styles.forgotText}>Lupa password?</Text>
              </TouchableOpacity>
            </View>

            {/* Tombol Masuk */}
            <TouchableOpacity
              style={[styles.btnPrimary, loading && styles.btnDisabled]}
              onPress={handleLogin}
              disabled={loading}
              activeOpacity={0.85}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <>
                  <Ionicons name="lock-closed" size={16} color="#fff" style={{ marginRight: 8 }} />
                  <Text style={styles.btnPrimaryText}>Masuk</Text>
                </>
              )}
            </TouchableOpacity>

            {/* Link ke Register */}
            <View style={styles.switchRow}>
              <Text style={styles.switchText}>Belum punya akun? </Text>
              <TouchableOpacity onPress={() => router.push('/(auth)/register')}>
                <Text style={styles.switchLink}>Daftar Sekarang</Text>
              </TouchableOpacity>
            </View>

            {/* Footer */}
            <Text style={styles.footer}>
              Dengan menggunakan Lapordisini, Anda menyetujui{' '}
              <Text style={styles.footerLink}>Syarat &amp; Ketentuan</Text> dan{' '}
              <Text style={styles.footerLink}>Kebijakan Privasi</Text>.
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const AVATAR_COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444'];

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#F3F4F6' },
  flex: { flex: 1 },
  scrollContent: {
    flexGrow: 1,
    minHeight: '100%',
  },

  // ── Brand Panel ──
  brandPanel: {
    backgroundColor: '#1E293B',
    paddingVertical: 48,
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 260,
  },
  brandOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(15,23,42,0.55)',
  },
  brandContent: { alignItems: 'center', zIndex: 1 },
  logoBox: {
    width: 56,
    height: 56,
    borderRadius: 14,
    backgroundColor: '#3B82F6',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  brandTitle: { fontSize: 22, fontWeight: '700', color: '#fff', marginBottom: 8 },
  brandDesc: {
    fontSize: 13,
    color: '#CBD5E1',
    textAlign: 'center',
    lineHeight: 20,
    maxWidth: 260,
    marginBottom: 20,
  },
  avatarRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#1E293B',
    marginLeft: -6,
  },
  avatarText: { color: '#fff', fontSize: 12, fontWeight: '700' },
  statsBox: { marginLeft: 10 },
  statsNumber: { color: '#fff', fontWeight: '700', fontSize: 14 },
  statsLabel: { color: '#94A3B8', fontSize: 11 },

  // ── Form Panel ──
  formPanel: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    marginTop: -20,
    paddingHorizontal: 24,
    paddingTop: 32,
    paddingBottom: 40,
    flex: 1,
  },
  formTitle: { fontSize: 22, fontWeight: '700', color: '#111827', textAlign: 'center', marginBottom: 6 },
  formSubtitle: { fontSize: 13, color: '#6B7280', textAlign: 'center', marginBottom: 24 },

  label: { fontSize: 13, fontWeight: '600', color: '#374151', marginBottom: 6 },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 10,
    backgroundColor: '#F9FAFB',
    paddingHorizontal: 12,
    marginBottom: 16,
    height: 48,
  },
  inputIcon: { marginRight: 8 },
  input: { flex: 1, fontSize: 14, color: '#111827' },
  inputFlex: { flex: 1 },
  eyeBtn: { padding: 4 },

  rememberRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  checkboxRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  checkbox: {
    width: 18,
    height: 18,
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: '#D1D5DB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: { backgroundColor: '#3B82F6', borderColor: '#3B82F6' },
  rememberText: { fontSize: 13, color: '#374151' },
  forgotText: { fontSize: 13, color: '#3B82F6', fontWeight: '500' },

  btnPrimary: {
    backgroundColor: '#3B82F6',
    borderRadius: 10,
    height: 50,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    shadowColor: '#3B82F6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  btnDisabled: { opacity: 0.6 },
  btnPrimaryText: { color: '#fff', fontSize: 16, fontWeight: '700' },

  switchRow: { flexDirection: 'row', justifyContent: 'center', marginBottom: 20 },
  switchText: { fontSize: 13, color: '#6B7280' },
  switchLink: { fontSize: 13, color: '#3B82F6', fontWeight: '600' },

  footer: { fontSize: 11, color: '#9CA3AF', textAlign: 'center', lineHeight: 18 },
  footerLink: { color: '#3B82F6' },
});
