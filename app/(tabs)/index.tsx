import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import AppLayout from '@/components/app-layout';
import { getStoredUser } from '@/services/auth.service';
import { getReportStats, getReports, Report, ReportStats } from '@/services/report.service';

const STATUS_COLOR: Record<string, string> = {
  menunggu: '#F59E0B',
  disetujui: '#10B981',
  ditolak: '#EF4444',
};

const STATUS_LABEL: Record<string, string> = {
  menunggu: 'Menunggu',
  disetujui: 'Disetujui',
  ditolak: 'Ditolak',
};

export default function DashboardScreen() {
  const [userName, setUserName] = useState('');
  const [stats, setStats] = useState<ReportStats>({ total: 0, menunggu: 0, disetujui: 0, ditolak: 0 });
  const [recentReports, setRecentReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const [user, statsData, reports] = await Promise.all([
        getStoredUser(),
        getReportStats(),
        getReports(),
      ]);
      setUserName(user?.name ?? '');
      setStats(statsData);
      setRecentReports(reports.slice(0, 5));
    } catch {
      // tampilkan data kosong jika gagal
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  const onRefresh = () => { setRefreshing(true); loadData(); };

  const QUICK_ACTIONS = [
    { label: 'Buat Laporan', icon: 'document-text-outline' as const, color: '#3B82F6', route: '/(tabs)/buat-laporan' },
    { label: 'Riwayat', icon: 'time-outline' as const, color: '#3B82F6', route: '/(tabs)/riwayat' },
    { label: 'Notifikasi', icon: 'notifications-outline' as const, color: '#EF4444', route: '/(tabs)/notifikasi' },
    { label: 'Profil', icon: 'person-outline' as const, color: '#8B5CF6', route: '/(tabs)/profil' },
  ];

  const STAT_CARDS = [
    { label: 'Total Laporan', value: stats.total, icon: 'document-outline' as const, color: '#6B7280' },
    { label: 'Menunggu', value: stats.menunggu, icon: 'time-outline' as const, color: '#F59E0B' },
    { label: 'Disetujui', value: stats.disetujui, icon: 'checkmark-circle-outline' as const, color: '#10B981' },
    { label: 'Ditolak', value: stats.ditolak, icon: 'close-circle-outline' as const, color: '#EF4444' },
  ];

  if (loading) {
    return (
      <AppLayout title="Dashboard" subtitle="Selamat datang kembali" userName={userName}>
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#3B82F6" />
        </View>
      </AppLayout>
    );
  }

  return (
    <AppLayout title="Dashboard" subtitle="Selamat datang kembali" userName={userName} scrollable={false}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#3B82F6" />}
      >
        {/* Welcome Banner */}
        <View style={styles.banner}>
          <View style={styles.bannerLeft}>
            <Text style={styles.bannerMeta}>Warga RW 04 — RT 02</Text>
            <Text style={styles.bannerTitle}>Wellcome, {userName.split(' ')[0]}!</Text>
            <Text style={styles.bannerDesc}>
              Selamat datang di website pelaporan warga. Gunakan platform ini untuk membuat laporan,
              memantau proses verifikasi, dan mendapatkan update terbaru mengenai pengaduan di
              lingkungan Anda.
            </Text>
          </View>
          <TouchableOpacity
            style={styles.bannerBtn}
            onPress={() => router.push('/(tabs)/buat-laporan')}
            activeOpacity={0.85}
          >
            <Ionicons name="document-text-outline" size={14} color="#fff" />
            <Text style={styles.bannerBtnText}>Buat Laporan Baru</Text>
          </TouchableOpacity>
        </View>

        {/* Quick Actions */}
        <View style={styles.grid2}>
          {QUICK_ACTIONS.map((item) => (
            <TouchableOpacity
              key={item.label}
              style={styles.quickCard}
              onPress={() => router.push(item.route as any)}
              activeOpacity={0.8}
            >
              <Ionicons name={item.icon} size={26} color={item.color} />
              <Text style={styles.quickLabel}>{item.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Stat Cards */}
        <View style={styles.grid2}>
          {STAT_CARDS.map((item) => (
            <View key={item.label} style={styles.statCard}>
              <Ionicons name={item.icon} size={22} color={item.color} />
              <Text style={styles.statValue}>{item.value}</Text>
              <Text style={styles.statLabel}>{item.label}</Text>
            </View>
          ))}
        </View>

        {/* Laporan Terbaru */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View>
              <Text style={styles.sectionTitle}>Laporan Terbaru</Text>
              <Text style={styles.sectionSub}>Kumpulan laporan yang baru-baru ini Anda buat</Text>
            </View>
            <TouchableOpacity onPress={() => router.push('/(tabs)/riwayat')}>
              <Text style={styles.seeAll}>Lihat Semua →</Text>
            </TouchableOpacity>
          </View>

          {recentReports.length === 0 ? (
            <View style={styles.emptyBox}>
              <Text style={styles.emptyText}>Belum ada laporan. Buat laporan pertama Anda!</Text>
            </View>
          ) : (
            recentReports.map((report) => (
              <View key={report.id} style={styles.reportItem}>
                <View style={styles.reportInfo}>
                  <Text style={styles.reportTitle} numberOfLines={1}>{report.title}</Text>
                  <Text style={styles.reportCategory}>{report.category}</Text>
                </View>
                <View style={[styles.statusBadge, { backgroundColor: `${STATUS_COLOR[report.status]}20` }]}>
                  <Text style={[styles.statusText, { color: STATUS_COLOR[report.status] }]}>
                    {STATUS_LABEL[report.status]}
                  </Text>
                </View>
              </View>
            ))
          )}
        </View>
      </ScrollView>
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  scrollContent: { paddingHorizontal: 16, paddingBottom: 32 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: 60 },

  // Banner
  banner: {
    backgroundColor: '#1E293B',
    borderRadius: 14,
    padding: 20,
    marginBottom: 16,
    marginTop: 4,
  },
  bannerLeft: { marginBottom: 14 },
  bannerMeta: { fontSize: 11, color: '#94A3B8', marginBottom: 4 },
  bannerTitle: { fontSize: 20, fontWeight: '700', color: '#fff', marginBottom: 8 },
  bannerDesc: { fontSize: 12, color: '#CBD5E1', lineHeight: 18 },
  bannerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#3B82F6',
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 14,
    alignSelf: 'flex-start',
  },
  bannerBtnText: { color: '#fff', fontSize: 13, fontWeight: '600' },

  // Grid
  grid2: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 16,
  },
  quickCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    alignItems: 'flex-start',
    gap: 8,
    borderWidth: 1,
    borderColor: '#F3F4F6',
  },
  quickLabel: { fontSize: 13, color: '#374151', fontWeight: '500' },
  statCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    alignItems: 'flex-start',
    gap: 4,
    borderWidth: 1,
    borderColor: '#F3F4F6',
  },
  statValue: { fontSize: 24, fontWeight: '700', color: '#111827' },
  statLabel: { fontSize: 12, color: '#6B7280' },

  // Section
  section: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#F3F4F6',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 14,
  },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: '#111827' },
  sectionSub: { fontSize: 12, color: '#6B7280', marginTop: 2 },
  seeAll: { fontSize: 13, color: '#3B82F6', fontWeight: '500' },
  emptyBox: { paddingVertical: 32, alignItems: 'center' },
  emptyText: { fontSize: 13, color: '#9CA3AF' },
  reportItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: '#F9FAFB',
  },
  reportInfo: { flex: 1, marginRight: 10 },
  reportTitle: { fontSize: 13, fontWeight: '600', color: '#111827' },
  reportCategory: { fontSize: 11, color: '#6B7280', marginTop: 2 },
  statusBadge: { borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4 },
  statusText: { fontSize: 11, fontWeight: '600' },
});
