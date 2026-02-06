import React, { useState } from 'react';
import { View, StyleSheet, StatusBar, Platform } from 'react-native';
import Sidebar from './Sidebar';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const [isCollapsed, setIsCollapsed] = useState(false);

  return (
    <View style={styles.safeArea}>
      <View style={styles.container}>
        {/* Sidebar fija a la izquierda */}
        <View style={[styles.sidebarContainer, isCollapsed && styles.sidebarCollapsed]}>
          <Sidebar isCollapsed={isCollapsed} toggleCollapse={() => setIsCollapsed(!isCollapsed)} />
        </View>

        {/* Contenido dinámico a la derecha */}
        <View style={styles.contentContainer}>
          {children}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#121212',
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  container: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: '#000',
  },
  sidebarContainer: {
    width: 260,
    height: '100%',
    zIndex: 10,
  },
  sidebarCollapsed: {
    width: 80,
  },
  contentContainer: {
    flex: 1,
    backgroundColor: '#000',
    padding: 0, // El padding lo manejará cada pantalla
  },
});
