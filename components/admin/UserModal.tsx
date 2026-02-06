import React, { useState, useEffect } from 'react';
import { View, Text, Modal, StyleSheet, TouchableOpacity, TextInput, ActivityIndicator, Alert, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface UserModalProps {
    visible: boolean;
    user?: any; // If null/undefined -> Create Mode. If set -> Edit Mode
    onClose: () => void;
    onSubmit: (userData: any) => Promise<void>;
}

export default function UserModal({ visible, user, onClose, onSubmit }: UserModalProps) {
    const [name, setName] = useState('');
    const [surname, setSurname] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [role, setRole] = useState('ROLE_USER');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (user) {
            setName(user.name);
            setSurname(user.surname);
            setEmail(user.email);
            setRole(user.role);
            setPassword(''); // Don't show password on edit, only allow reset if backend supported it or if we add logic.
            // For now, if provided on Edit, it updates it. If not, it keeps old one (backend logic depend)
        } else {
            setName('');
            setSurname('');
            setEmail('');
            setPassword('');
            setRole('ROLE_USER');
        }
    }, [user, visible]);

    const handleSubmit = async () => {
        if (!name || !surname || !email) {
            Alert.alert('Error', 'Todos los campos son obligatorios');
            return;
        }
        if (!user && !password) {
            Alert.alert('Error', 'La contraseña es obligatoria para nuevos usuarios');
            return;
        }

        const userData = {
            name,
            surname,
            email,
            role,
            ...(password ? { password } : {})
        };

        setLoading(true);
        try {
            await onSubmit(userData);
            onClose();
        } catch (error) {
            // Error handled by parent usually
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal
            animationType="slide"
            transparent={true}
            visible={visible}
            onRequestClose={onClose}
        >
            <View style={styles.centeredView}>
                <View style={styles.modalView}>
                    <View style={styles.header}>
                        <Text style={styles.modalTitle}>
                            {user ? 'Editar Usuario' : 'Nuevo Usuario'}
                        </Text>
                        <TouchableOpacity onPress={onClose}>
                            <Ionicons name="close" size={24} color="#fff" />
                        </TouchableOpacity>
                    </View>

                    <ScrollView style={styles.form}>
                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>Nombre</Text>
                            <TextInput
                                style={styles.input}
                                value={name}
                                onChangeText={setName}
                                placeholder="Ej. Juan"
                                placeholderTextColor="#666"
                            />
                        </View>
                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>Apellido</Text>
                            <TextInput
                                style={styles.input}
                                value={surname}
                                onChangeText={setSurname}
                                placeholder="Ej. Pérez"
                                placeholderTextColor="#666"
                            />
                        </View>
                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>Email</Text>
                            <TextInput
                                style={styles.input}
                                value={email}
                                onChangeText={setEmail}
                                autoCapitalize="none"
                                placeholder="email@example.com"
                                placeholderTextColor="#666"
                            />
                        </View>
                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>
                                {user ? 'Contraseña (Opcional)' : 'Contraseña'}
                            </Text>
                            <TextInput
                                style={styles.input}
                                value={password}
                                onChangeText={setPassword}
                                secureTextEntry
                                placeholder={user ? "********" : "Mínimo 6 caracteres"}
                                placeholderTextColor="#666"
                            />
                        </View>

                        {/* Simple Role Selector */}
                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>Rol</Text>
                            <View style={styles.roleContainer}>
                                <TouchableOpacity
                                    style={[styles.roleButton, role === 'ROLE_USER' && styles.roleActive]}
                                    onPress={() => setRole('ROLE_USER')}
                                >
                                    <Text style={[styles.roleText, role === 'ROLE_USER' && styles.roleTextActive]}>Usuario</Text>
                                </TouchableOpacity>
                                <TouchableOpacity
                                    style={[styles.roleButton, role === 'ROLE_ADMIN' && styles.roleActive]}
                                    onPress={() => setRole('ROLE_ADMIN')}
                                >
                                    <Text style={[styles.roleText, role === 'ROLE_ADMIN' && styles.roleTextActive]}>Admin</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    </ScrollView>

                    <TouchableOpacity
                        style={styles.submitButton}
                        onPress={handleSubmit}
                        disabled={loading}
                    >
                        {loading ? (
                            <ActivityIndicator color="#fff" />
                        ) : (
                            <Text style={styles.submitButtonText}>
                                {user ? 'Guardar Cambios' : 'Crear Usuario'}
                            </Text>
                        )}
                    </TouchableOpacity>
                </View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    centeredView: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0,0,0,0.8)',
    },
    modalView: {
        width: '90%',
        maxWidth: 400,
        backgroundColor: '#1a1a1a',
        borderRadius: 20,
        padding: 20,
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.25,
        shadowRadius: 4,
        elevation: 5,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
        borderBottomWidth: 1,
        borderBottomColor: '#333',
        paddingBottom: 15
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#fff',
    },
    form: {
        maxHeight: 400,
    },
    inputGroup: {
        marginBottom: 15,
    },
    label: {
        color: '#aaa',
        marginBottom: 8,
        fontSize: 14,
        fontWeight: '500',
    },
    input: {
        backgroundColor: '#2a2a2a',
        borderRadius: 10,
        color: '#fff',
        paddingHorizontal: 16,
        paddingVertical: 12,
        fontSize: 16,
        borderWidth: 1,
        borderColor: '#333'
    },
    roleContainer: {
        flexDirection: 'row',
        gap: 10
    },
    roleButton: {
        flex: 1,
        padding: 10,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#333',
        alignItems: 'center'
    },
    roleActive: {
        backgroundColor: '#00d4ff',
        borderColor: '#00d4ff'
    },
    roleText: {
        color: '#aaa',
        fontWeight: 'bold'
    },
    roleTextActive: {
        color: '#fff'
    },
    submitButton: {
        backgroundColor: '#00d4ff',
        borderRadius: 12,
        padding: 15,
        alignItems: 'center',
        marginTop: 20
    },
    submitButtonText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 16
    }
});
