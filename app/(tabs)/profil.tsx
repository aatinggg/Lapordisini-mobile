import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import AppLayout from '@/components/app-layout';
import { getStoredUser } from '@/services/auth.service';
import { getProfile, updateProfile, uploadAvatar, UserProfile } from '@/services/report.service';

export default function ProfilScreen() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    rt_rw: '',
    address: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  const loadProfile = useCallback(async () => {
    try {
      // Coba ambil dari API, fallback ke AsyncStorage
      let data: UserProfile;
      try {
        data = await getProfile();
      } catch {
        const stored = await getStoredUser();
        data = {
          id: stored?.id ?? '',
          name: stored?.name ?? '',
          email: stored?.email ?? '',
          phone: stored?.phone ?? '',
          rt_rw: '',
          address: '',
        };
      }
      setProfile(data);
      setForm({
        name: data.name,
        email: data.email,
        phone: data.phone ?? '',
        rt_rw: data.rt_rw ?? '',
        address: data.address ?? '',
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadProfile(); }, [loadProfile]);

  const handleSave = async () => {
    if (!form.name.trim()) { Alert.alert('Perhatian', 'Nama lengkap wajib diisi.'); return; }
    setSaving(true);
    try {
      const updated = await updateProfile(form);
      setProfile(updated);
      Alert.alert('Berhasil', 'Profil berhasil diperbarui.');
    } catch (e: any) {
      Alert.alert('Gagal', e?.response?.data?.message ?? 'Gagal menyimpan perubahan.');
    } finally {
      setSaving(false);
    }
  };

  const handlePickAvatar = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Izin Diperlukan', 'Izinkan akses galeri untuk mengganti foto profil.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) {
      setUploadingAvatar(true);
      try {
        const { avatar } = await uploadAvatar(result.assets[0].uri);
        setProfile((prev) => prev ? { ...prev, avatar } : prev);
      } catch {
        Alert.alert('Gagal', 'Gagal mengunggah foto profil.');
      } finally {
        setUploadingAvatar(false);
      }
    }
  };

  const initials = form.name
    .split(' ')
    .slice(0, 2)
    .map((w) => w.charAt(0).toUpperCase())
    .join('');

  if (loading) {
    return (
      <AppLayout title="Profil" subtitle="Kelola laporan dan profil Anda">
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#3B82F6" />
        </View>
      </AppLayout>
    );
  }

  return (
    <AppLayout title="Profil" subtitle="Kelola laporan dan profil Anda">
      <View style={styles.card}>
        {/* Header Kartu */}
        <Text style={styles.cardTitle}>Informasi Profil</Text>
        <Text style={styles.cardSub}>Kelola data pribadi Anda</Text>

        {/* Avatar */}
        <View style={styles.avatarSection}>
          <TouchableOpacity onPress={handlePickAvatar} activeOpacity={0.8} style={styles.avatarWrapper}>
            {profile?.avatar ? (
              <Image source={{ uri: profile.avatar }} style={styles.avatarImg} />
            ) : (
              <View style={styles.avatarPlaceholder}>
                <Ionicons name="person" size={32} color="#9CA3AF" />
              </View>
            )}
            {uploadingAvatar && (
              <View style={styles.avatarOverlay}>
                <ActivityIndicator color="#fff" size="small" />
              </View>
            )}
          </TouchableOpacity>
          <View style={styles.avatarInfo}>
            <Text style={styles.avatarName}>{form.name || 'Nama Pengguna'}</Text>
            <Text style={styles.avatarRole}>Warga {form.rt_rw || 'RW'}</Text>
            <TouchableOpacity onPress={handlePickAvatar}>
              <Text style={styles.changePhotoText}>Ganti Foto Profil</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Form Fields */}
        <View style={styles.formGrid}>
          {/* Nama Lengkap */}
          <View style={styles.fieldHalf}>
            <Text style={styles.label}>Nama Lengkap</Text>
            <TextInput
              style={styles.input}
              value={form.name}
              onChangeText={(v) => setForm((p) => ({ ...p, name: v }))}
              placeholder="Nama lengkap"
              placeholderTextColor="#9CA3AF"
            />
          </View>

          {/* Email */}
          <View style={styles.fieldHalf}>
            <Text style={styles.label}>Email</Text>
            <TextInput
              style={styles.input}
              value={form.email}
              onChangeText={(v) => setForm((p) => ({ ...p, email: v }))}
              placeholder="nama@email.com"
              placeholderTextColor="#9CA3AF"
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>

          {/* No. Handphone */}
          <View style={styles.fieldHalf}>
            <Text style={styles.label}>No. Handphone</Text>
            <TextInput
              style={styles.input}
              value={form.phone}
              onChangeText={(v) => setForm((p) => ({ ...p, phone: v }))}
              placeholder="0812xxxxxxxx"
              placeholderTextColor="#9CA3AF"
              keyboardType="phone-pad"
            />
          </View>

          {/* RT / RW */}
          <View style={styles.fieldHalf}>
            <Text style={styles.label}>RT / RW</Text>
            <TextInput
              style={styles.input}
              value={form.rt_rw}
              onChangeText={(v) => setForm((p) => ({ ...p, rt_rw: v }))}
              placeholder="RT 02 / RW 04"
              placeholderTextColor="#9CA3AF"
            />
          </View>

          {/* Alamat Lengkap */}
          <View style={styles.fieldFull}>
            <Text style={styles.label}>Alamat Lengkap</Text>
            <TextInput
              style={[styles.input, styles.textarea]}
              value={form.address}
              onChangeText={(v) => setForm((p) => ({ ...p, address: v }))}
              placeholder="Jl. Melati No. 45, Kelurahan Mawar"
              placeholderTextColor="#9CA3AF"
              multiline
              numberOfLines={3}
              textAlignVertical="top"
            />
          </View>
        </View>

        {/* Tombol Simpan */}
        <TouchableOpacity
          style={[styles.btnSave, saving && styles.btnDisabled]}
          onPress={handleSave}
          disabled={saving}
          activeOpacity={0.85}
        >
          {saving ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : (
            <>
              <Ionicons name="save-outline" size={16} color="#fff" />
              <Text style={styles.btnSaveText}>Simpan Perubahan</Text>
            </>
          )}
        </TouchableOpacity>
      </View>
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: 60 },

  card: {
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 20,
    borderWidth: 1,
    borderColor: '#F3F4F6',
  },
  cardTitle: { fontSize: 16, fontWeight: '700', color: '#111827', marginBottom: 2 },
  cardSub: { fontSize: 13, color: '#6B7280', marginBottom: 20 },

  // Avatar
  avatarSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginBottom: 24,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  avatarWrapper: { position: 'relative' },
  avatarImg: { width: 72, height: 72, borderRadius: 36 },
  avatarPlaceholder: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  avatarOverlay: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 36,
    backgroundColor: 'rgba(0,0,0,0.4)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInfo: { flex: 1 },
  avatarName: { fontSize: 16, fontWeight: '700', color: '#111827' },
  avatarRole: { fontSize: 13, color: '#6B7280', marginTop: 2 },
  changePhotoText: { fontSize: 13, color: '#3B82F6', fontWeight: '500', marginTop: 6 },

  // Form
  formGrid: { gap: 0 },
  fieldHalf: { marginBottom: 16 },
  fieldFull: { marginBottom: 16 },
  label: { fontSize: 13, fontWeight: '600', color: '#374151', marginBottom: 6 },
  input: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 14,
    color: '#111827',
    backgroundColor: '#F9FAFB',
  },
  textarea: { minHeight: 80, paddingTop: 11 },

  // Button
  btnSave: {
    backgroundColor: '#3B82F6',
    borderRadius: 10,
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 4,
    shadowColor: '#3B82F6',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 3,
  },
  btnDisabled: { opacity: 0.6 },
  btnSaveText: { color: '#fff', fontSize: 15, fontWeight: '700' },
});
