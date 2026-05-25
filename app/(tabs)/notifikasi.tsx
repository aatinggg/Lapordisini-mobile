import { Ionicons } from '@expo/vector-icons';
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
import {
  getNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  Notification,
} from '@/services/report.service';

type NotifType = Notification['type'];

const TYPE_CONFIG: Record<NotifType, { icon: keyof typeof Ionicons.glyphMap; color: string; bg: string }> = {
  success: { icon: 'checkmark-circle', color: '#10B981', bg: '#ECFDF5' },
  info: { icon: 'information-circle', color: '#3B82F6', bg: '#EFF6FF' },
  error: { icon: 'close-circle', color: '#EF4444', bg: '#FEF2F2' },
  warning: { icon: 'alert-circle', color: '#F59E0B', bg: '#FFFBEB' },
};

function formatDate(dateStr: string) {
  const d = new Date(dateStr);
  return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }) +
    ', ' + d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
}

export default function NotifikasiScreen() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [userName, setUserName] = useState('');

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  const loadData = useCallback(async () => {
    try {
      const [user, data] = await Promise.all([getStoredUser(), getNotifications()]);
      setUserName(user?.name ?? '');
      setNotifications(data);
    } catch {
      setNotifications([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  const onRefresh = () => { setRefreshing(true); loadData(); };

  const handleMarkAll = async () => {
    try {
      await markAllNotificationsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
    } catch { /* silent */ }
  };

  const handleMarkOne = async (id: string | number) => {
    try {
      await markNotificationRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, is_read: true } : n))
      );
    } catch { /* silent */ }
  };

  return (
    <AppLayout
      title="Notifikasi"
      subtitle="Kelola laporan dan profil Anda"
      userName={userName}
      notifCount={unreadCount}
      scrollable={false}
    >
      {/* Subheader */}
      <View style={styles.subHeader}>
        <Text style={styles.unreadLabel}>
          {unreadCount > 0 ? `${unreadCount} notifikasi belum dibaca` : 'Semua notifikasi sudah dibaca'}
        </Text>
        {unreadCount > 0 && (
          <TouchableOpacity onPress={handleMarkAll} activeOpacity={0.8}>
            <Text style={styles.markAllText}>✓ Tandai semua dibaca</Text>
          </TouchableOpacity>
        )}
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#3B82F6" />
        </View>
      ) : (
        <ScrollView
          style={styles.flex}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#3B82F6" />}
        >
          {notifications.length === 0 ? (
            <View style={styles.emptyBox}>
              <Ionicons name="notifications-off-outline" size={48} color="#D1D5DB" />
              <Text style={styles.emptyText}>Belum ada notifikasi</Text>
            </View>
          ) : (
            notifications.map((notif, index) => {
              const cfg = TYPE_CONFIG[notif.type] ?? TYPE_CONFIG.info;
              return (
                <TouchableOpacity
                  key={notif.id}
                  style={[
                    styles.notifItem,
                    !notif.is_read && styles.notifUnread,
                    index < notifications.length - 1 && styles.notifBorder,
                  ]}
                  onPress={() => !notif.is_read && handleMarkOne(notif.id)}
                  activeOpacity={0.85}
                >
                  {/* Icon */}
                  <View style={[styles.iconBox, { backgroundColor: cfg.bg }]}>
                    <Ionicons name={cfg.icon} size={20} color={cfg.color} />
                  </View>

                  {/* Content */}
                  <View style={styles.notifContent}>
                    <View style={styles.notifTitleRow}>
                      <Text style={styles.notifTitle}>{notif.title}</Text>
                      {!notif.is_read && <View style={styles.dot} />}
                    </View>
                    <Text style={styles.notifMessage}>{notif.message}</Text>
                    <Text style={styles.notifDate}>{formatDate(notif.created_at)}</Text>
                  </View>
                </TouchableOpacity>
              );
            })
          )}
        </ScrollView>
      )}
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },

  subHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  unreadLabel: { fontSize: 13, color: '#6B7280' },
  markAllText: { fontSize: 13, color: '#3B82F6', fontWeight: '500' },

  emptyBox: { paddingTop: 80, alignItems: 'center', gap: 12 },
  emptyText: { fontSize: 14, color: '#9CA3AF' },

  notifItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 12,
    backgroundColor: '#fff',
  },
  notifUnread: { backgroundColor: '#F0F7FF' },
  notifBorder: { borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  notifContent: { flex: 1 },
  notifTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 3 },
  notifTitle: { fontSize: 14, fontWeight: '600', color: '#111827', flex: 1 },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#3B82F6',
    flexShrink: 0,
  },
  notifMessage: { fontSize: 13, color: '#6B7280', lineHeight: 18, marginBottom: 4 },
  notifDate: { fontSize: 11, color: '#9CA3AF' },
});
