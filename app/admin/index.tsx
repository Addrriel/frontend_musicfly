import React from 'react';
import { StyleSheet, Text, View, TouchableOpacity, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

export default function AdminDashboard() {
    const router = useRouter();

    const MENU_CARDS = [
        {
            title: 'Mi Perfil',
            description: 'Administra tu información personal y seguridad.',
            icon: 'person-circle-outline',
            route: '/admin/profile',
            color: ['#FF00D6', '#FF4D00'], // Gradiente Pink-Orange
        },
        {
            title: 'Gestor de Canciones',
            description: 'Sube, edita o elimina canciones de la plataforma.',
            icon: 'musical-notes',
            route: '/admin/songs',
            color: ['#00E5FF', '#2979FF'], // Gradiente Cyan-Blue
        },
        {
            title: 'Gestor de Usuarios',
            description: 'Controla los usuarios registrados en el sistema.',
            icon: 'people',
            route: '/admin/users',
            color: ['#00E676', '#1DE9B6'], // Gradiente Green-Teal
        },
    ];

    return (
        <ScrollView style={styles.container} contentContainerStyle={styles.content}>
            <View style={styles.header}>
                <Text style={styles.welcomeText}>Bienvenido, Admin</Text>
                <Text style={styles.subText}>Selecciona un módulo para comenzar a trabajar.</Text>
            </View>

            <View style={styles.grid}>
                {MENU_CARDS.map((item, index) => (
                    <TouchableOpacity
                        key={index}
                        style={styles.cardContainer}
                        onPress={() => router.push(item.route as any)}
                    >
                        <LinearGradient
                            colors={item.color as any}
                            style={styles.cardGradient}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 1 }}
                        >
                            <View style={styles.iconContainer}>
                                <Ionicons name={item.icon as any} size={40} color="#fff" />
                            </View>
                            <View style={styles.textContainer}>
                                <Text style={styles.cardTitle}>{item.title}</Text>
                                <Text style={styles.cardDesc}>{item.description}</Text>
                            </View>
                            <Ionicons name="arrow-forward-circle" size={32} color="rgba(255,255,255,0.8)" style={styles.arrow} />
                        </LinearGradient>
                    </TouchableOpacity>
                ))}
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#000',
    },
    content: {
        padding: 30,
    },
    header: {
        marginBottom: 40,
    },
    welcomeText: {
        fontSize: 32,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 5,
    },
    subText: {
        fontSize: 16,
        color: '#888',
    },
    grid: {
        gap: 20,
    },
    cardContainer: {
        borderRadius: 20,
        height: 140, // Altura fija para uniformidad
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 5 },
        shadowOpacity: 0.3,
        shadowRadius: 10,
        elevation: 8,
    },
    cardGradient: {
        flex: 1,
        borderRadius: 20,
        flexDirection: 'row',
        alignItems: 'center',
        padding: 20,
    },
    iconContainer: {
        width: 70,
        height: 70,
        borderRadius: 35,
        backgroundColor: 'rgba(255,255,255,0.2)',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 20,
    },
    textContainer: {
        flex: 1,
    },
    cardTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 5,
    },
    cardDesc: {
        fontSize: 14,
        color: 'rgba(255,255,255,0.9)',
        lineHeight: 20,
    },
    arrow: {
        marginLeft: 10,
    },
});
