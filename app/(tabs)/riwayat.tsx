import { Ionicons } from '@expo/vector-icons';
import React, { useCallback, useEffect, useState } from 'react';
import {
    ActivityIndicator,
    RefreshControl,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

import AppLayout from '@/components/app-layout';
import { getStoredUser } from '@/services/auth.service';
import { getReports, Report, ReportStatus } from '@/services/report.service';

type FilterTab = 'semua' | 'menunggu' | 'disetujui' | 'ditolak';

const FILTER_TABS: { key: FilterTab; label: string }[] = [
  { key: 'semua', label: 'Semua' },
  { key: 'menunggu', label: 'Menunggu' },
  { key: 'disetujui', label: 'Disetujui' },
  { key: 'ditolak', label: 'Ditolak' },
];

const STATUS_COLOR: Record<string, string> = {
  menunggu: '#F59E0B',
  disetujui: '#10B981',
  ditolak: '#EF4444',
};

const STATUS_BG: Record<string, string> = {
  menunggu: '#FFFBEB',
  disetujui: '#ECFDF5',
  ditolak: '#FEF2F2',
};

const STATUS_LABEL: Record<string, string> = {
  menunggu: 'Menunggu',
  disetujui: 'Disetujui',
  ditolak: 'Ditolak',
};

function formatDate(dateStr: string) {
  const d = new Date(dateStr);
  return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
}

export default function RiwayatScreen() {
  const [activeTab, setActiveTab] = useState<FilterTab>('semua');
  const [search, setSearch] = useState('');
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [userName, setUserName] = useState('');

  const loadData = useCallback(async (tab: FilterTab) => {
    try {
      const [user, data] = await Promise.all([
        getStoredUser(),
        getReports(tab as ReportStatus),
      ]);
      setUserName(user?.name ?? '');
      setReports(data);
    } catch {
      setReports([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    setLoading(true);
    loadData(activeTab);
  }, [activeTab, loadData]);

  const onRefresh = () => { setRefreshing(true); loadData(activeTab); };

  const filtered = reports.filter((r) =>
    r.title.toLowerCase().includes(search.toLowerCase()) ||
    r.category.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AppLayout
      title="Riwayat Pengaduan"
      subtitle="Pantau status laporan pengaduan Anda"
      userName={userName}
      scrollable={false}
    >
      {/* Search */}
      <View style={styles.searchRow}>
        <View style={styles.searchBox}>
          <Ionicons name="search-outline" size={16} color="#9CA3AF" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Cari laporan..."
            placeholderTextColor="#9CA3AF"
            value={search}
            onChangeText={setSearch}
          />
        </View>
      </View>

      {/* Filter Tabs */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.tabsRow}
      >
        {FILTER_TABS.map((tab) => (
          <TouchableOpacity
            key={tab.key}
            style={[styles.tabBtn, activeTab === tab.key && styles.tabBtnActive]}
            onPress={() => setActiveTab(tab.key)}
            activeOpacity={0.8}
          >
            <Text style={[styles.tabText, activeTab === tab.key && styles.tabTextActive]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* List */}
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#3B82F6" />
        </View>
      ) : (
        <ScrollView
          style={styles.flex}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#3B82F6" />}
        >
          <View style={styles.card}>
            {filtered.length === 0 ? (
              <View style={styles.emptyBox}>
                <Ionicons name="document-text-outline" size={40} color="#D1D5DB" />
                <Text style={styles.emptyText}>Tidak ada laporan ditemukan.</Text>
              </View>
            ) : (
              filtered.map((report, index) => (
                <View
                  key={report.id}
                  style={[styles.reportItem, index < filtered.length - 1 && styles.reportBorder]}
                >
                  <View style={styles.reportTop}>
                    <Text style={styles.reportTitle} numberOfLines={2}>{report.title}</Text>
                    <View style={[styles.badge, { backgroundColor: STATUS_BG[report.status] }]}>
                      <Text style={[styles.badgeText, { color: STATUS_COLOR[report.status] }]}>
                        {STATUS_LABEL[report.status]}
                      </Text>
                    </View>
                  </View>
                  <View style={styles.reportMeta}>
                    <View style={styles.metaItem}>
                      <Ionicons name="grid-outline" size={12} color="#9CA3AF" />
                      <Text style={styles.metaText}>{report.category}</Text>
                    </View>
                    <View style={styles.metaItem}>
                      <Ionicons name="location-outline" size={12} color="#9CA3AF" />
                      <Text style={styles.metaText} numberOfLines={1}>{report.location}</Text>
                    </View>
                    <View style={styles.metaItem}>
                      <Ionicons name="calendar-outline" size={12} color="#9CA3AF" />
                      <Text style={styles.metaText}>{formatDate(report.created_at)}</Text>
                    </View>
                  </View>
                </View>
              ))
            )}
          </View>
        </ScrollView>
      )}
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },

  searchRow: { paddingHorizontal: 16, paddingBottom: 10 },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    paddingHorizontal: 12,
    height: 42,
  },
  searchIcon: { marginRight: 8 },
  searchInput: { flex: 1, fontSize: 14, color: '#111827' },

  tabsRow: { paddingHorizontal: 16, paddingBottom: 12, gap: 8 },
  tabBtn: {
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  tabBtnActive: { backgroundColor: '#3B82F6', borderColor: '#3B82F6' },
  tabText: { fontSize: 13, color: '#6B7280', fontWeight: '500' },
  tabTextActive: { color: '#fff', fontWeight: '600' },

  listContent: { paddingHorizontal: 16, paddingBottom: 32 },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#F3F4F6',
    overflow: 'hidden',
  },
  emptyBox: { paddingVertical: 48, alignItems: 'center', gap: 10 },
  emptyText: { fontSize: 14, color: '#9CA3AF' },

  reportItem: { padding: 16 },
  reportBorder: { borderBottomWidth: 1, borderBottomColor: '#F9FAFB' },
  reportTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 10,
    marginBottom: 8,
  },
  reportTitle: { flex: 1, fontSize: 14, fontWeight: '600', color: '#111827', lineHeight: 20 },
  badge: { borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4, flexShrink: 0 },
  badgeText: { fontSize: 11, fontWeight: '600' },
  reportMeta: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaText: { fontSize: 11, color: '#9CA3AF' },
});
