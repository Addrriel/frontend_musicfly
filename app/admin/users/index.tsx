import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View, FlatList, ActivityIndicator, Alert, TouchableOpacity } from 'react-native';
import { API_URL } from '@/constants/config';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import UserModal from '@/components/admin/UserModal';

interface User {
    _id: string;
    name: string;
    surname: string;
    email: string;
    role: string;
    image?: string;
}

export default function UsersScreen() {
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [modalVisible, setModalVisible] = useState(false);
    const [selectedUser, setSelectedUser] = useState<User | undefined>(undefined);
    const router = useRouter();

    const fetchUsers = async () => {
        try {
            const token = await AsyncStorage.getItem('token');
            if (!token) {
                Alert.alert('Error', 'No estás autenticado');
                router.replace('/');
                return;
            }

            const response = await fetch(`${API_URL}/admin/users`, {
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                }
            });

            const data = await response.json();

            if (response.ok) {
                if (data.users) {
                    setUsers(data.users);
                } else {
                    setUsers([]);
                }
            } else {
                Alert.alert('Error', data.message || 'Error al obtener usuarios');
            }
        } catch (error) {
            console.error(error);
            Alert.alert('Error', 'Error de conexión');
        } finally {
            setLoading(false);
        }
    };

    const handleCreateUser = async (userData: any) => {
        const token = await AsyncStorage.getItem('token');
        const response = await fetch(`${API_URL}/admin/user`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(userData)
        });

        const data = await response.json();
        if (response.ok) {
            Alert.alert('Éxito', 'Usuario creado correctamente');
            fetchUsers(); // Refresh
        } else {
            Alert.alert('Error', data.message || 'Error al crear usuario');
            throw new Error('Failed');
        }
    };

    const handleUpdateUser = async (userData: any) => {
        if (!selectedUser) return;
        const token = await AsyncStorage.getItem('token');
        const response = await fetch(`${API_URL}/admin/user/${selectedUser._id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(userData)
        });

        const data = await response.json();
        if (response.ok) {
            Alert.alert('Éxito', 'Usuario actualizado correctamente');
            fetchUsers(); // Refresh
        } else {
            Alert.alert('Error', data.message || 'Error al actualizar usuario');
            throw new Error('Failed');
        }
    };

    const confirmDelete = (user: User) => {
        Alert.alert(
            'Eliminar Usuario',
            `¿Estás seguro de que quieres eliminar a ${user.name} ${user.surname}?`,
            [
                { text: 'Cancelar', style: 'cancel' },
                { text: 'Eliminar', style: 'destructive', onPress: () => handleDeleteUser(user._id) }
            ]
        );
    };

    const handleDeleteUser = async (id: string) => {
        try {
            const token = await AsyncStorage.getItem('token');
            const response = await fetch(`${API_URL}/admin/user/${id}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (response.ok) {
                Alert.alert('Éxito', 'Usuario eliminado');
                setUsers(prev => prev.filter(u => u._id !== id));
            } else {
                Alert.alert('Error', 'No se pudo eliminar el usuario');
            }
        } catch (error) {
            Alert.alert('Error', 'Error de conexión');
        }
    };

    const openCreateModal = () => {
        setSelectedUser(undefined);
        setModalVisible(true);
    };

    const openEditModal = (user: User) => {
        setSelectedUser(user);
        setModalVisible(true);
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const renderItem = ({ item }: { item: User }) => (
        <View style={styles.card}>
            <View style={styles.avatarContainer}>
                {item.image && item.image !== 'null' ? (
                    // Assuming you might have logic to show user avatars if implemented
                    <Ionicons name="person" size={24} color="#fff" />
                ) : (
                    <Ionicons name="person" size={24} color="#fff" />
                )}
            </View>
            <View style={styles.infoContainer}>
                <Text style={styles.name}>{item.name} {item.surname}</Text>
                <Text style={styles.email}>{item.email}</Text>
                <Text style={styles.role}>{item.role}</Text>
            </View>
            <View style={styles.actions}>
                <TouchableOpacity style={styles.actionButton} onPress={() => openEditModal(item)}>
                    <Ionicons name="pencil" size={20} color="#00d4ff" />
                </TouchableOpacity>
                <TouchableOpacity style={styles.deleteButton} onPress={() => confirmDelete(item)}>
                    <Ionicons name="trash" size={20} color="#ff4444" />
                </TouchableOpacity>
            </View>
        </View>
    );

    if (loading) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" color="#00d4ff" />
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>Gestión de Usuarios</Text>
                <TouchableOpacity style={styles.addButton} onPress={openCreateModal}>
                    <Ionicons name="add" size={24} color="#fff" />
                    <Text style={styles.addButtonText}>Nuevo</Text>
                </TouchableOpacity>
            </View>

            <FlatList
                data={users}
                renderItem={renderItem}
                keyExtractor={(item) => item._id}
                contentContainerStyle={styles.listContent}
                ListEmptyComponent={<Text style={styles.emptyText}>No hay usuarios registrados.</Text>}
            />

            <UserModal
                visible={modalVisible}
                user={selectedUser}
                onClose={() => setModalVisible(false)}
                onSubmit={selectedUser ? handleUpdateUser : handleCreateUser}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#000',
        padding: 20,
    },
    center: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#000',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#fff',
    },
    addButton: {
        flexDirection: 'row',
        backgroundColor: '#00d4ff',
        paddingHorizontal: 15,
        paddingVertical: 8,
        borderRadius: 20,
        alignItems: 'center',
    },
    addButtonText: {
        color: '#fff',
        fontWeight: 'bold',
        marginLeft: 5,
    },
    listContent: {
        paddingBottom: 20,
    },
    card: {
        flexDirection: 'row',
        backgroundColor: '#1a1a1a',
        borderRadius: 12,
        padding: 15,
        marginBottom: 10,
        alignItems: 'center',
    },
    avatarContainer: {
        width: 50,
        height: 50,
        borderRadius: 25,
        backgroundColor: '#333',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 15,
    },
    infoContainer: {
        flex: 1,
    },
    name: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
    email: {
        color: '#aaa',
        fontSize: 14,
    },
    role: {
        color: '#00d4ff',
        fontSize: 12,
        marginTop: 4,
        textTransform: 'uppercase',
    },
    actions: {
        flexDirection: 'row',
    },
    actionButton: {
        padding: 10,
    },
    deleteButton: {
        padding: 10,
        marginLeft: 5
    },
    emptyText: {
        color: '#888',
        textAlign: 'center',
        marginTop: 50,
        fontSize: 16,
    },
});
