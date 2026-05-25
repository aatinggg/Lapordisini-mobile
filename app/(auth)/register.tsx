import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useState } from 'react';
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

import { register } from '@/services/auth.service';

export default function RegisterScreen() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showPasswordConfirm, setShowPasswordConfirm] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [loading, setLoading] = useState(false);

  const validate = (): string | null => {
    if (!name.trim()) return 'Nama lengkap wajib diisi.';
    if (!email.trim()) return 'Email wajib diisi.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return 'Format email tidak valid.';
    if (!phone.trim()) return 'No. Handphone wajib diisi.';
    if (password.length < 8) return 'Password minimal 8 karakter.';
    if (password !== passwordConfirm) return 'Konfirmasi password tidak cocok.';
    if (!agreeTerms) return 'Anda harus menyetujui Syarat & Ketentuan.';
    return null;
  };

  const handleRegister = async () => {
    const error = validate();
    if (error) {
      Alert.alert('Perhatian', error);
      return;
    }

    setLoading(true);
    try {
      await register({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        password,
        passwordConfirmation: passwordConfirm,
      });
      Alert.alert(
        'Pendaftaran Berhasil',
        'Akun Anda telah dibuat. Silakan masuk dengan email dan password Anda.',);

        router.push('/(auth)/login');
    } catch (err: any) {
      const message =
        err?.response?.data?.message ?? 'Pendaftaran gagal. Silakan coba lagi.';
      Alert.alert('Pendaftaran Gagal', message);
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
              {/* Tombol Kembali */}
              <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
                <Ionicons name="chevron-back" size={20} color="#fff" />
              </TouchableOpacity>

              <View style={styles.logoBox}>
                <Ionicons name="briefcase" size={28} color="#fff" />
              </View>
              <Text style={styles.brandTitle}>RWCare</Text>
              <Text style={styles.brandDesc}>
                Bergabunglah dengan ribuan warga yang membangun lingkungan RW yang lebih baik melalui
                platform digital.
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
            <Text style={styles.formTitle}>Buat Akun Baru</Text>
            <Text style={styles.formSubtitle}>Daftar gratis dan mulai laporkan keluhan Anda</Text>

            {/* Nama Lengkap */}
            <Text style={styles.label}>Nama Lengkap</Text>
            <View style={styles.inputWrapper}>
              <Ionicons name="person-outline" size={18} color="#9CA3AF" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Masukkan nama lengkap"
                placeholderTextColor="#9CA3AF"
                autoCapitalize="words"
                value={name}
                onChangeText={setName}
              />
            </View>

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

            {/* No. Handphone */}
            <Text style={styles.label}>No. Handphone</Text>
            <View style={styles.inputWrapper}>
              <Ionicons name="phone-portrait-outline" size={18} color="#9CA3AF" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="0812xxxxxxxx"
                placeholderTextColor="#9CA3AF"
                keyboardType="phone-pad"
                value={phone}
                onChangeText={setPhone}
              />
            </View>

            {/* Password */}
            <Text style={styles.label}>Password</Text>
            <View style={styles.inputWrapper}>
              <Ionicons name="lock-closed-outline" size={18} color="#9CA3AF" style={styles.inputIcon} />
              <TextInput
                style={[styles.input, styles.inputFlex]}
                placeholder="Minimal 8 karakter"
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

            {/* Konfirmasi Password */}
            <Text style={styles.label}>Konfirmasi Password</Text>
            <View style={styles.inputWrapper}>
              <Ionicons name="lock-closed-outline" size={18} color="#9CA3AF" style={styles.inputIcon} />
              <TextInput
                style={[styles.input, styles.inputFlex]}
                placeholder="Ulangi password"
                placeholderTextColor="#9CA3AF"
                secureTextEntry={!showPasswordConfirm}
                value={passwordConfirm}
                onChangeText={setPasswordConfirm}
              />
              <TouchableOpacity
                onPress={() => setShowPasswordConfirm(!showPasswordConfirm)}
                style={styles.eyeBtn}
              >
                <Ionicons
                  name={showPasswordConfirm ? 'eye-outline' : 'eye-off-outline'}
                  size={18}
                  color="#9CA3AF"
                />
              </TouchableOpacity>
            </View>

            {/* Checkbox Syarat */}
            <TouchableOpacity
              style={styles.termsRow}
              onPress={() => setAgreeTerms(!agreeTerms)}
              activeOpacity={0.7}
            >
              <View style={[styles.checkbox, agreeTerms && styles.checkboxChecked]}>
                {agreeTerms && <Ionicons name="checkmark" size={12} color="#fff" />}
              </View>
              <Text style={styles.termsText}>
                Saya menyetujui{' '}
                <Text style={styles.termsLink}>Syarat &amp; Ketentuan</Text> serta{' '}
                <Text style={styles.termsLink}>Kebijakan Privasi</Text>
              </Text>
            </TouchableOpacity>

            {/* Tombol Daftar */}
            <TouchableOpacity
              style={[styles.btnPrimary, loading && styles.btnDisabled]}
              onPress={handleRegister}
              disabled={loading}
              activeOpacity={0.85}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <>
                  <Ionicons name="person-add" size={16} color="#fff" style={{ marginRight: 8 }} />
                  <Text style={styles.btnPrimaryText}>Daftar Sekarang</Text>
                </>
              )}
            </TouchableOpacity>

            {/* Link ke Login */}
            <View style={styles.switchRow}>
              <Text style={styles.switchText}>Sudah punya akun? </Text>
              <TouchableOpacity onPress={() => router.push('/(auth)/login')}>
                <Text style={styles.switchLink}>Masuk Sekarang</Text>
              </TouchableOpacity>
            </View>

            {/* Footer */}
            <Text style={styles.footer}>
              Dengan menggunakan RWCare, Anda menyetujui{' '}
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
  scrollContent: { flexGrow: 1 },

  // ── Brand Panel ──
  brandPanel: {
    backgroundColor: '#1E3A5F',
    paddingVertical: 48,
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 280,
  },
  brandOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(15,30,60,0.5)',
  },
  brandContent: { alignItems: 'center', zIndex: 1, width: '100%' },
  backBtn: {
    position: 'absolute',
    top: -28,
    left: 0,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoBox: {
    width: 56,
    height: 56,
    borderRadius: 14,
    backgroundColor: '#3B82F6',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
    marginTop: 16,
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
    borderColor: '#1E3A5F',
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

  termsRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    marginBottom: 20,
  },
  checkbox: {
    width: 18,
    height: 18,
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: '#D1D5DB',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
    flexShrink: 0,
  },
  checkboxChecked: { backgroundColor: '#3B82F6', borderColor: '#3B82F6' },
  termsText: { fontSize: 13, color: '#374151', flex: 1, lineHeight: 20 },
  termsLink: { color: '#3B82F6', fontWeight: '500' },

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
