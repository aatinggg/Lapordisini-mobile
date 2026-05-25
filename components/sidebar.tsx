import { Ionicons } from '@expo/vector-icons';
import { router, usePathname } from 'expo-router';
import React from 'react';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import { logout } from '@/services/auth.service';

interface NavItem {
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  route: string;
  badge?: number;
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Dashboard', icon: 'grid-outline', route: '/(tabs)/' },
  { label: 'Buat Laporan', icon: 'document-text-outline', route: '/(tabs)/buat-laporan' },
  { label: 'Riwayat Pengaduan', icon: 'time-outline', route: '/(tabs)/riwayat' },
  { label: 'Notifikasi', icon: 'notifications-outline', route: '/(tabs)/notifikasi' },
  { label: 'Profil', icon: 'person-outline', route: '/(tabs)/profil' },
];

interface SidebarProps {
  notifCount?: number;
  userName?: string;
}

export default function Sidebar({ notifCount = 0, userName = 'N' }: SidebarProps) {
  const pathname = usePathname();

  const handleLogout = async () => {
    await logout();
    router.replace('/(auth)/login');
  };

  const isActive = (route: string) => {
    if (route === '/(tabs)/') return pathname === '/' || pathname === '/index';
    return pathname.includes(route.replace('/(tabs)', ''));
  };

  return (
    <View style={styles.sidebar}>
      {/* Logo */}
      <View style={styles.logoRow}>
        <View style={styles.logoBox}>
          <Ionicons name="briefcase" size={18} color="#fff" />
        </View>
        <Text style={styles.logoText}>RWCare</Text>
      </View>

      {/* Label Warga */}
      <Text style={styles.sectionLabel}>Warga</Text>

      {/* Nav Items */}
      <View style={styles.navList}>
        {NAV_ITEMS.map((item) => {
          const active = isActive(item.route);
          const badge = item.label === 'Notifikasi' ? notifCount : 0;
          return (
            <TouchableOpacity
              key={item.route}
              style={[styles.navItem, active && styles.navItemActive]}
              onPress={() => router.push(item.route as any)}
              activeOpacity={0.7}
            >
              <Ionicons
                name={item.icon}
                size={18}
                color={active ? '#3B82F6' : '#6B7280'}
              />
              <Text style={[styles.navLabel, active && styles.navLabelActive]}>
                {item.label}
              </Text>
              {badge > 0 && (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{badge}</Text>
                </View>
              )}
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Logout */}
      <TouchableOpacity style={styles.logoutRow} onPress={handleLogout} activeOpacity={0.7}>
        <View style={styles.avatarCircle}>
          <Text style={styles.avatarLetter}>{userName.charAt(0).toUpperCase()}</Text>
        </View>
        <Text style={styles.logoutText}>Keluar</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  sidebar: {
    width: 200,
    backgroundColor: '#fff',
    borderRightWidth: 1,
    borderRightColor: '#F3F4F6',
    paddingTop: 16,
    paddingBottom: 16,
    flex: 1,
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 20,
    gap: 8,
  },
  logoBox: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#1E293B',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoText: { fontSize: 15, fontWeight: '700', color: '#111827' },
  sectionLabel: {
    fontSize: 11,
    color: '#9CA3AF',
    fontWeight: '500',
    paddingHorizontal: 16,
    marginBottom: 6,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  navList: { flex: 1 },
  navItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 10,
    borderRadius: 8,
    marginHorizontal: 8,
    marginBottom: 2,
  },
  navItemActive: { backgroundColor: '#EFF6FF' },
  navLabel: { fontSize: 13, color: '#6B7280', flex: 1 },
  navLabelActive: { color: '#3B82F6', fontWeight: '600' },
  badge: {
    backgroundColor: '#EF4444',
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  badgeText: { color: '#fff', fontSize: 10, fontWeight: '700' },
  logoutRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 10,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
    marginTop: 8,
  },
  avatarCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#1E293B',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarLetter: { color: '#fff', fontSize: 12, fontWeight: '700' },
  logoutText: { fontSize: 13, color: '#EF4444', fontWeight: '500' },
});
