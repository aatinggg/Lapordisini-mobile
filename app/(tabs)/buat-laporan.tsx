import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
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
import { Category, createReport, getCategories } from '@/services/report.service';

// Icon fallback per nama kategori (case-insensitive partial match)
function getCategoryIcon(name: string): keyof typeof Ionicons.glyphMap {
  const n = name.toLowerCase();
  if (n.includes('sanitasi') || n.includes('air')) return 'water-outline';
  if (n.includes('keamanan') || n.includes('kriminal')) return 'shield-outline';
  if (n.includes('infrastruktur') || n.includes('jalan')) return 'construct-outline';
  if (n.includes('lingkungan') || n.includes('hijau')) return 'leaf-outline';
  if (n.includes('fasilitas') || n.includes('umum')) return 'business-outline';
  if (n.includes('kebersihan') || n.includes('sampah')) return 'trash-outline';
  return 'alert-circle-outline';
}

export default function BuatLaporanScreen() {
  const [title, setTitle] = useState('');
  const [categoryId, setCategoryId] = useState<number | null>(null);
  const [description, setDescription] = useState('');
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Kategori dari backend
  const [categories, setCategories] = useState<Category[]>([]);
  const [loadingCategories, setLoadingCategories] = useState(true);

  const loadCategories = useCallback(async () => {
    setLoadingCategories(true);
    const data = await getCategories();
    setCategories(data);
    setLoadingCategories(false);
  }, []);

  useEffect(() => { loadCategories(); }, [loadCategories]);

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Izin Diperlukan', 'Izinkan akses galeri untuk mengunggah foto.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) {
      setImage(result.assets[0].uri);
    }
  };

  const validate = (): string | null => {
    if (!title.trim()) return 'Judul laporan wajib diisi.';
    if (!description.trim()) return 'Deskripsi wajib diisi.';
    return null;
  };

  const handleSubmit = async () => {
    const err = validate();
    if (err) { Alert.alert('Perhatian', err); return; }

    setLoading(true);
    try {
      await createReport({
        title: title.trim(),
        description: description.trim(),
        // Kirim null jika tidak dipilih — backend sudah handle category_id nullable
        category_id: categoryId ?? null,
        image: image ?? undefined,
      });
      Alert.alert('Berhasil', 'Laporan Anda telah berhasil dikirim.', [
        { text: 'OK', onPress: () => router.push('/(tabs)/riwayat') },
      ]);
      setTitle('');
      setCategoryId(null);
      setDescription('');
      setImage(null);
    } catch (e: any) {
      const errData = e?.response?.data;
      console.error('createReport error:', JSON.stringify(errData, null, 2));
      Alert.alert(
        'Gagal mengirim laporan',
        errData?.message ?? e?.message ?? 'Terjadi kesalahan. Coba lagi.',
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppLayout title="Buat Laporan" subtitle="Isi detail pengaduan Anda dengan lengkap">
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Form Pengaduan</Text>
        <Text style={styles.cardSub}>Isi detail pengaduan Anda dengan lengkap</Text>

        {/* Judul */}
        <Text style={styles.label}>
          Judul Laporan <Text style={styles.required}>*</Text>
        </Text>
        <TextInput
          style={styles.input}
          placeholder="Contoh: Lampu jalan mati di Jl. Melati"
          placeholderTextColor="#9CA3AF"
          value={title}
          onChangeText={setTitle}
        />

        {/* Kategori — dari backend */}
        <Text style={styles.label}>Kategori</Text>
        {loadingCategories ? (
          <ActivityIndicator size="small" color="#3B82F6" style={styles.catLoader} />
        ) : categories.length === 0 ? (
          <Text style={styles.catEmpty}>Kategori tidak tersedia</Text>
        ) : (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoryRow}
          >
            {categories.map((cat) => {
              const active = categoryId === cat.id;
              return (
                <TouchableOpacity
                  key={cat.id}
                  style={[styles.categoryBtn, active && styles.categoryBtnActive]}
                  onPress={() => setCategoryId(active ? null : cat.id)}
                  activeOpacity={0.8}
                >
                  <Ionicons
                    name={getCategoryIcon(cat.name)}
                    size={14}
                    color={active ? '#3B82F6' : '#6B7280'}
                  />
                  <Text style={[styles.categoryText, active && styles.categoryTextActive]}>
                    {cat.name}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        )}

        {/* Deskripsi */}
        <Text style={[styles.label, { marginTop: 18 }]}>
          Deskripsi <Text style={styles.required}>*</Text>
        </Text>
        <View style={styles.textareaWrapper}>
          <TextInput
            style={styles.textarea}
            placeholder="Jelaskan detail masalah yang Anda temui..."
            placeholderTextColor="#9CA3AF"
            multiline
            numberOfLines={5}
            maxLength={500}
            value={description}
            onChangeText={setDescription}
            textAlignVertical="top"
          />
          <Text style={styles.charCount}>{description.length}/500</Text>
        </View>

        {/* Upload Foto */}
        <Text style={styles.label}>Foto Pendukung</Text>
        <TouchableOpacity style={styles.uploadBox} onPress={pickImage} activeOpacity={0.8}>
          {image ? (
            <View style={styles.previewWrapper}>
              <Image source={{ uri: image }} style={styles.previewImg} />
              <TouchableOpacity
                style={styles.removeImg}
                onPress={() => setImage(null)}
                hitSlop={{ top: 8, right: 8, bottom: 8, left: 8 }}
              >
                <Ionicons name="close-circle" size={22} color="#EF4444" />
              </TouchableOpacity>
            </View>
          ) : (
            <>
              <Ionicons name="cloud-upload-outline" size={32} color="#9CA3AF" />
              <Text style={styles.uploadText}>Klik untuk Upload Foto</Text>
              <Text style={styles.uploadSub}>Format JPG/PNG, maks 5MB</Text>
            </>
          )}
        </TouchableOpacity>

        {/* Actions */}
        <View style={styles.actionRow}>
          <TouchableOpacity
            style={styles.btnCancel}
            onPress={() => router.back()}
            activeOpacity={0.8}
          >
            <Text style={styles.btnCancelText}>Batal</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.btnSubmit, loading && styles.btnDisabled]}
            onPress={handleSubmit}
            disabled={loading}
            activeOpacity={0.85}
          >
            {loading ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <>
                <Ionicons name="send" size={14} color="#fff" />
                <Text style={styles.btnSubmitText}>Kirim Laporan</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 20,
    borderWidth: 1,
    borderColor: '#F3F4F6',
  },
  cardTitle: { fontSize: 17, fontWeight: '700', color: '#111827', marginBottom: 4 },
  cardSub: { fontSize: 13, color: '#6B7280', marginBottom: 20 },

  label: { fontSize: 13, fontWeight: '600', color: '#374151', marginBottom: 8 },
  required: { color: '#EF4444' },

  input: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 14,
    color: '#111827',
    backgroundColor: '#F9FAFB',
    marginBottom: 18,
  },

  catLoader: { marginBottom: 18 },
  catEmpty: { fontSize: 13, color: '#9CA3AF', marginBottom: 18 },
  categoryRow: { gap: 8, paddingBottom: 4 },
  categoryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    backgroundColor: '#F9FAFB',
  },
  categoryBtnActive: { borderColor: '#3B82F6', backgroundColor: '#EFF6FF' },
  categoryText: { fontSize: 12, color: '#6B7280' },
  categoryTextActive: { color: '#3B82F6', fontWeight: '600' },

  textareaWrapper: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 10,
    backgroundColor: '#F9FAFB',
    marginBottom: 18,
  },
  textarea: {
    padding: 12,
    fontSize: 14,
    color: '#111827',
    minHeight: 110,
  },
  charCount: {
    fontSize: 11,
    color: '#9CA3AF',
    textAlign: 'right',
    paddingRight: 12,
    paddingBottom: 8,
  },

  uploadBox: {
    borderWidth: 1.5,
    borderColor: '#D1D5DB',
    borderStyle: 'dashed',
    borderRadius: 10,
    paddingVertical: 28,
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#F9FAFB',
    marginBottom: 20,
    minHeight: 120,
    justifyContent: 'center',
  },
  uploadText: { fontSize: 13, color: '#6B7280', fontWeight: '500' },
  uploadSub: { fontSize: 11, color: '#9CA3AF' },
  previewWrapper: { position: 'relative' },
  previewImg: { width: 120, height: 120, borderRadius: 10 },
  removeImg: { position: 'absolute', top: -8, right: -8 },

  actionRow: { flexDirection: 'row', gap: 10 },
  btnCancel: {
    flex: 1,
    height: 46,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnCancelText: { fontSize: 14, color: '#374151', fontWeight: '500' },
  btnSubmit: {
    flex: 2,
    height: 46,
    borderRadius: 10,
    backgroundColor: '#3B82F6',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    shadowColor: '#3B82F6',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 3,
  },
  btnDisabled: { opacity: 0.6 },
  btnSubmitText: { color: '#fff', fontSize: 14, fontWeight: '700' },
});
