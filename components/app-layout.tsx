/**
 * AppLayout — wrapper dengan sidebar di kiri dan konten di kanan.
 * Di mobile, sidebar bisa di-toggle via drawer dari kiri.
 */
import { Ionicons } from '@expo/vector-icons';
import React, { useRef, useState } from 'react';
import {
    Animated,
    Dimensions,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import Sidebar from './sidebar';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const IS_TABLET = SCREEN_WIDTH >= 768;
const DRAWER_WIDTH = 220;

interface AppLayoutProps {
  children: React.ReactNode;
  title: string;
  subtitle?: string;
  notifCount?: number;
  userName?: string;
  scrollable?: boolean;
}

export default function AppLayout({
  children,
  title,
  subtitle,
  notifCount = 0,
  userName = 'N',
  scrollable = true,
}: AppLayoutProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const slideAnim = useRef(new Animated.Value(-DRAWER_WIDTH)).current;

  const openDrawer = () => {
    setDrawerOpen(true);
    Animated.timing(slideAnim, {
      toValue: 0,
      duration: 250,
      useNativeDriver: Platform.OS !== 'web',
    }).start();
  };

  const closeDrawer = () => {
    Animated.timing(slideAnim, {
      toValue: -DRAWER_WIDTH,
      duration: 200,
      useNativeDriver: Platform.OS !== 'web',
    }).start(() => setDrawerOpen(false));
  };

  return (
    // edges: hanya top — bottom dihandle tab bar dari expo-router
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.container}>
        {/* Sidebar permanen di tablet */}
        {IS_TABLET && (
          <Sidebar notifCount={notifCount} userName={userName} />
        )}

        {/* Konten utama */}
        <View style={styles.main}>
          {/* Header mobile */}
          {!IS_TABLET && (
            <View style={styles.mobileHeader}>
              <TouchableOpacity onPress={openDrawer} style={styles.menuBtn} activeOpacity={0.7}>
                <Ionicons name="menu" size={22} color="#374151" />
              </TouchableOpacity>
              <View style={styles.logoRow}>
                <View style={styles.logoBox}>
                  <Ionicons name="briefcase" size={14} color="#fff" />
                </View>
                <Text style={styles.logoText}>RWCare</Text>
              </View>
              {/* Spacer kanan agar logo tetap di tengah */}
              <View style={styles.menuBtn} />
            </View>
          )}

          {/* Page header */}
          <View style={styles.pageHeader}>
            <Text style={styles.pageTitle}>{title}</Text>
            {subtitle ? <Text style={styles.pageSubtitle}>{subtitle}</Text> : null}
          </View>

          {/* Konten */}
          {scrollable ? (
            <ScrollView
              style={styles.flex}
              contentContainerStyle={styles.scrollContent}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              {children}
            </ScrollView>
          ) : (
            <View style={styles.flex}>{children}</View>
          )}
        </View>
      </View>

      {/* Drawer untuk mobile — slide dari kiri (tanpa Modal untuk menghindari bug web) */}
      {!IS_TABLET && drawerOpen && (
        <View style={styles.drawerOverlay}>
          {/* Backdrop */}
          <Pressable style={styles.drawerBackdrop} onPress={closeDrawer} />

          {/* Panel drawer dengan animasi slide */}
          <Animated.View
            style={[
              styles.drawerPanel,
              { transform: [{ translateX: slideAnim }] },
            ]}
          >
            <SafeAreaView style={styles.drawerSafe} edges={['top', 'bottom']}>
              <Sidebar notifCount={notifCount} userName={userName} />
            </SafeAreaView>
          </Animated.View>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#F9FAFB' },
  container: { flex: 1, flexDirection: 'row' },
  flex: { flex: 1 },
  main: { flex: 1, backgroundColor: '#F9FAFB' },

  // Mobile header
  mobileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  menuBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  logoBox: {
    width: 26,
    height: 26,
    borderRadius: 6,
    backgroundColor: '#1E293B',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoText: { fontSize: 14, fontWeight: '700', color: '#111827' },

  // Page header
  pageHeader: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
    backgroundColor: '#F9FAFB',
  },
  pageTitle: { fontSize: 22, fontWeight: '700', color: '#111827' },
  pageSubtitle: { fontSize: 13, color: '#6B7280', marginTop: 2 },

  scrollContent: { paddingHorizontal: 16, paddingBottom: 32 },

  // Drawer
  drawerOverlay: {
    ...StyleSheet.absoluteFillObject,
    flexDirection: 'row',
    zIndex: 100,
  },
  drawerBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  drawerPanel: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: DRAWER_WIDTH,
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 2, height: 0 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 10,
    zIndex: 101,
  },
  drawerSafe: { flex: 1 },
});
