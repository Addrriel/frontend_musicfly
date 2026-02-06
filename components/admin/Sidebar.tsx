import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated } from 'react-native';
import { useRouter, usePathname } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

const MENU_ITEMS = [
  { name: 'Dashboard', icon: 'grid-outline', route: '/admin' },
  { name: 'Perfil', icon: 'person-outline', route: '/admin/profile' },
  { name: 'Canciones', icon: 'musical-notes-outline', route: '/admin/songs' },
  { name: 'Usuarios', icon: 'people-outline', route: '/admin/users' },
];

interface SidebarProps {
  isCollapsed: boolean;
  toggleCollapse: () => void;
}

export default function Sidebar({ isCollapsed, toggleCollapse }: SidebarProps) {
  const router = useRouter();
  const pathname = usePathname();

  const handleLogout = () => {
    // Aquí implementaremos la lógica de limpiar token
    router.replace('/');
  };

  return (
    <View style={[styles.container, isCollapsed && styles.collapsedContainer]}>
      {/* Toggle Button */}
      <TouchableOpacity onPress={toggleCollapse} style={styles.toggleButton}>
        <Ionicons name={isCollapsed ? "chevron-forward" : "chevron-back"} size={20} color="#666" />
      </TouchableOpacity>

      {/* Header */}
      <View style={styles.header}>
        <Ionicons name="musical-notes" size={isCollapsed ? 30 : 40} color="#00d4ff" />
        {!isCollapsed && (
          <>
            <Text style={styles.title}>Musicfly</Text>
            <Text style={styles.subtitle}>ADMIN PANEL</Text>
          </>
        )}
      </View>

      {/* Menu */}
      <View style={styles.menu}>
        {MENU_ITEMS.map((item) => {
          // Check if current route starts with item route (for nested pages)
          // Exact match for dashboard to avoid highlighting it on subpages if desired, 
          // or startsWith excluding others.
          const isActive = item.route === '/admin'
            ? pathname === '/admin'
            : pathname.startsWith(item.route);

          return (
            <TouchableOpacity
              key={item.route}
              style={[
                styles.menuItem,
                isActive && styles.activeItem,
                isCollapsed && styles.collapsedMenuItem
              ]}
              onPress={() => router.push(item.route as any)}
            >
              <Ionicons
                name={item.icon as any}
                size={22}
                color={isActive ? '#fff' : '#888'}
              />
              {!isCollapsed && (
                <Text style={[styles.menuText, isActive && styles.activeText]}>
                  {item.name}
                </Text>
              )}
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Footer / Logout */}
      <TouchableOpacity
        style={[styles.logoutButton, isCollapsed && styles.collapsedLogoutButton]}
        onPress={handleLogout}
      >
        <Ionicons name="log-out-outline" size={24} color="#ff4444" />
        {!isCollapsed && <Text style={styles.logoutText}>Cerrar Sesión</Text>}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: 260,
    height: '100%',
    backgroundColor: '#121212',
    paddingVertical: 40,
    paddingHorizontal: 20,
    borderRightWidth: 1,
    borderRightColor: '#2a2a2a',
    justifyContent: 'space-between',
    position: 'relative' // for absolute toggle button if needed, but flex is fine
  },
  collapsedContainer: {
    width: 80,
    paddingHorizontal: 10,
    alignItems: 'center'
  },
  toggleButton: {
    position: 'absolute',
    right: -12, // Half outside
    top: 40,
    backgroundColor: '#2a2a2a',
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 100,
    borderWidth: 1,
    borderColor: '#333'
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
    minHeight: 80,
    justifyContent: 'center'
  },
  title: {
    color: '#fff',
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 10,
    letterSpacing: 1,
  },
  subtitle: {
    color: '#00d4ff',
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 3,
    marginTop: 5,
  },
  menu: {
    flex: 1,
    width: '100%'
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 12,
    marginBottom: 8,
  },
  collapsedMenuItem: {
    justifyContent: 'center',
    paddingHorizontal: 0,
    width: '100%',
    aspectRatio: 1 // square-ish
  },
  activeItem: {
    backgroundColor: '#2a2a2a',
    borderLeftWidth: 4,
    borderLeftColor: '#00d4ff',
  },
  menuText: {
    color: '#888',
    fontSize: 15,
    marginLeft: 15,
    fontWeight: '500',
  },
  activeText: {
    color: '#fff',
    fontWeight: '700',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    backgroundColor: 'rgba(255, 68, 68, 0.1)',
    borderRadius: 12,
  },
  collapsedLogoutButton: {
    justifyContent: 'center',
    padding: 15,
    backgroundColor: 'transparent'
  },
  logoutText: {
    color: '#ff4444',
    marginLeft: 15,
    fontSize: 15,
    fontWeight: '600',
  },
});
