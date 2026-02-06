import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, Modal, Animated, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../constants/theme';
import { API_URL } from '../constants/config';
import { useColorScheme } from 'react-native';

const { width } = Dimensions.get('window');
const SIDEBAR_WIDTH = width * 0.75;

interface UserSidebarProps {
    isVisible: boolean;
    onClose: () => void;
    user: any;
    activeTab: 'home' | 'favorites';
    onNavigate: (tab: 'home' | 'favorites') => void;
    onLogout: () => void;
}

export default function UserSidebar({ isVisible, onClose, user, activeTab, onNavigate, onLogout }: UserSidebarProps) {
    const colorScheme = useColorScheme();
    const theme = Colors[colorScheme ?? 'light'];

    if (!isVisible) return null;

    return (
        <Modal
            transparent
            visible={isVisible}
            animationType="fade"
            onRequestClose={onClose}
        >
            <View style={styles.overlay}>
                <TouchableOpacity style={styles.backdrop} onPress={onClose} />
                <View style={[styles.sidebar, { backgroundColor: theme.background, width: SIDEBAR_WIDTH }]}>

                    {/* Header: User Profile */}
                    <View style={[styles.header, { borderBottomColor: theme.icon }]}>
                        <Image
                            source={
                                user?.image && user.image !== 'null'
                                    ? { uri: `${API_URL}/get-image-user/${user.image}` }
                                    : require('../assets/images/react-logo.png') // Fallback or placeholder
                            }
                            style={styles.avatar}
                        />
                        <View style={styles.userInfo}>
                            <Text style={[styles.userName, { color: theme.text }]}>
                                {user?.name} {user?.surname}
                            </Text>
                            <Text style={[styles.userEmail, { color: theme.icon }]}>{user?.email}</Text>
                        </View>
                    </View>

                    {/* Menu Items */}
                    <View style={styles.menu}>
                        <TouchableOpacity
                            style={[
                                styles.menuItem,
                                activeTab === 'home' && { backgroundColor: theme.cardBackground }
                            ]}
                            onPress={() => { onNavigate('home'); onClose(); }}
                        >
                            <Ionicons name="home-outline" size={24} color={activeTab === 'home' ? theme.spotifyRed : theme.text} />
                            <Text style={[
                                styles.menuText,
                                { color: activeTab === 'home' ? theme.spotifyRed : theme.text }
                            ]}>
                                Inicio
                            </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[
                                styles.menuItem,
                                activeTab === 'favorites' && { backgroundColor: theme.cardBackground }
                            ]}
                            onPress={() => { onNavigate('favorites'); onClose(); }}
                        >
                            <Ionicons name="heart-outline" size={24} color={activeTab === 'favorites' ? theme.spotifyRed : theme.text} />
                            <Text style={[
                                styles.menuText,
                                { color: activeTab === 'favorites' ? theme.spotifyRed : theme.text }
                            ]}>
                                Mis Favoritos
                            </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.menuItem}
                            onPress={() => { alert('Próximamente'); onClose(); }}
                        >
                            <Ionicons name="musical-notes-outline" size={24} color={theme.text} />
                            <Text style={[styles.menuText, { color: theme.text }]}>Playlist</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.menuItem}
                            onPress={() => {
                                onNavigate('home'); // Reset active tab if needed or keep current
                                onClose();
                                // We need to use router from parent or use Link, but Sidebar is a component.
                                // Passed onNavigate only handles tabs. Ideally we need router or a callback.
                                // Let's use generic router push from here. requires hook.
                                const { router } = require('expo-router');
                                router.push('/(user)/profile');
                            }}
                        >
                            <Ionicons name="person-circle-outline" size={24} color={theme.text} />
                            <Text style={[styles.menuText, { color: theme.text }]}>Mi Perfil</Text>
                        </TouchableOpacity>
                    </View>

                    {/* Footer: Logout */}
                    <View style={[styles.footer, { borderTopColor: theme.icon }]}>
                        <TouchableOpacity style={styles.logoutButton} onPress={onLogout}>
                            <Ionicons name="log-out-outline" size={24} color={theme.spotifyRed} />
                            <Text style={[styles.logoutText, { color: theme.spotifyRed }]}>Cerrar Sesión</Text>
                        </TouchableOpacity>
                    </View>

                </View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        flexDirection: 'row',
    },
    backdrop: {
        flex: 1,
    },
    sidebar: {
        height: '100%',
        paddingTop: 50, // Safe area
        paddingHorizontal: 20,
        position: 'absolute',
        left: 0,
        shadowColor: "#000",
        shadowOffset: {
            width: 2,
            height: 0,
        },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
        elevation: 5,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingBottom: 20,
        marginBottom: 20,
        borderBottomWidth: StyleSheet.hairlineWidth,
    },
    avatar: {
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: '#ccc',
    },
    userInfo: {
        marginLeft: 15,
        flex: 1,
    },
    userName: {
        fontSize: 18,
        fontWeight: 'bold',
    },
    userEmail: {
        fontSize: 12,
    },
    menu: {
        flex: 1,
    },
    menuItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 15,
        paddingHorizontal: 10,
        borderRadius: 8,
        marginBottom: 5,
    },
    menuText: {
        marginLeft: 15,
        fontSize: 16,
        fontWeight: '500',
    },
    footer: {
        paddingVertical: 20,
        borderTopWidth: StyleSheet.hairlineWidth,
    },
    logoutButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 10,
    },
    logoutText: {
        marginLeft: 10,
        fontSize: 16,
        fontWeight: 'bold',
    },
});
