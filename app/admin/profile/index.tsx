import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, Image, Alert, ActivityIndicator, ScrollView, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { API_URL } from '@/constants/config';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as FileSystem from 'expo-file-system/legacy';



interface AdminProfile {
    _id: string;
    name: string;
    surname: string;
    email: string;
    image?: string;
    role: string;
}

export default function ProfileScreen() {
    const insets = useSafeAreaInsets();
    const [admin, setAdmin] = useState<AdminProfile | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [name, setName] = useState('');
    const [surname, setSurname] = useState('');
    const [email, setEmail] = useState('');
    const router = useRouter();

    const fetchProfile = async () => {
        try {
            const token = await AsyncStorage.getItem('token');
            if (!token) {
                router.replace('/');
                return;
            }

            const response = await fetch(`${API_URL}/admin/profile`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            const data = await response.json();

            if (response.ok) {
                setAdmin(data.admin);
                setName(data.admin.name);
                setSurname(data.admin.surname);
                setEmail(data.admin.email);
            } else {
                Alert.alert('Error', data.message || 'No se pudo cargar el perfil');
            }
        } catch (error) {
            console.error(error);
            Alert.alert('Error', 'Error de conexión');
        } finally {
            setLoading(false);
        }
    };

    const handleUpdate = async () => {
        try {
            setSaving(true);
            const token = await AsyncStorage.getItem('token');

            const response = await fetch(`${API_URL}/admin/profile`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ name, surname, email })
            });

            const data = await response.json();

            if (response.ok) {
                setAdmin(data.admin);
                Alert.alert('Éxito', 'Perfil actualizado correctamente');
            } else {
                Alert.alert('Error', data.message || 'Error al actualizar');
            }
        } catch (error) {
            Alert.alert('Error', 'Error al guardar cambios');
        } finally {
            setSaving(false);
        }
    };

    const pickImage = async () => {
        let result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images'],
            allowsEditing: true,
            aspect: [1, 1],
            quality: 1,
        });

        if (!result.canceled) {
            uploadImage(result.assets[0].uri);
        }
    };

    const uploadImage = async (uri: string) => {
        try {
            setSaving(true);
            const token = await AsyncStorage.getItem('token');
            const uploadUrl = `${API_URL}/admin/upload-image-profile`;

            // Fix for Android "Network request failed"
            // FileSystem.uploadAsync handles file:// correctly
            const uploadUri = Platform.OS === 'ios' ? uri.replace('file://', '') : uri;

            console.log('Uploading with FileSystem to:', uploadUrl);

            const response = await FileSystem.uploadAsync(uploadUrl, uploadUri, {
                fieldName: 'image',
                httpMethod: 'POST',
                uploadType: FileSystem.FileSystemUploadType.MULTIPART,
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
            });

            console.log('Upload response status:', response.status);

            // response.body is usually a string
            const data = JSON.parse(response.body);

            if (response.status === 200) {
                setAdmin(prev => prev ? { ...prev, image: data.image } : null);
                Alert.alert('Éxito', 'Imagen actualizada');
            } else {
                Alert.alert('Error', data.message || 'Error al subir imagen');
            }
        } catch (error) {
            console.error('Upload Error:', error);
            Alert.alert('Error', 'Error al subir la imagen');
        } finally {
            setSaving(false);
        }
    };

    // Helper to get image URL
    const getImageUrl = (imageFile?: string) => {
        if (!imageFile || imageFile === 'null') return null;
        return `${API_URL}/admin/get-image-profile/${imageFile}`;
    };

    useEffect(() => {
        fetchProfile();
    }, []);

    if (loading) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" color="#00d4ff" />
            </View>
        );
    }

    return (
        <ScrollView contentContainerStyle={[styles.container, { paddingTop: insets.top }]}>
            <View style={styles.header}>
                <Text style={styles.title}>Mi Perfil</Text>
            </View>

            <View style={styles.card}>
                <View style={styles.imageSection}>
                    <TouchableOpacity onPress={pickImage} style={styles.avatarContainer}>
                        {admin?.image && admin.image !== 'null' ? (
                            <Image
                                source={{ uri: getImageUrl(admin.image)! }}
                                style={styles.avatar}
                            />
                        ) : (
                            <Ionicons name="person" size={50} color="#666" />
                        )}
                        <View style={styles.editIconBadge}>
                            <Ionicons name="camera" size={14} color="#fff" />
                        </View>
                    </TouchableOpacity>
                    <Text style={styles.roleText}>{admin?.role || 'ADMIN'}</Text>
                </View>

                <View style={styles.form}>
                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Nombre</Text>
                        <TextInput
                            style={styles.input}
                            value={name}
                            onChangeText={setName}
                            placeholderTextColor="#666"
                        />
                    </View>

                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Apellido</Text>
                        <TextInput
                            style={styles.input}
                            value={surname}
                            onChangeText={setSurname}
                            placeholderTextColor="#666"
                        />
                    </View>

                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Email</Text>
                        <TextInput
                            style={[styles.input, styles.disabledInput]}
                            value={email}
                            editable={false}
                        />
                        <Text style={styles.helperText}>El email no se puede cambiar</Text>
                    </View>

                    <TouchableOpacity
                        style={[styles.saveButton, saving && styles.disabledButton]}
                        onPress={handleUpdate}
                        disabled={saving}
                    >
                        {saving ? (
                            <ActivityIndicator size="small" color="#fff" />
                        ) : (
                            <Text style={styles.saveButtonText}>Guardar Cambios</Text>
                        )}
                    </TouchableOpacity>
                </View>
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flexGrow: 1,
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
        marginBottom: 30,
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#fff',
    },
    card: {
        backgroundColor: '#1a1a1a',
        borderRadius: 16,
        padding: 24,
        alignItems: 'center',
    },
    imageSection: {
        alignItems: 'center',
        marginBottom: 30,
    },
    avatarContainer: {
        width: 100,
        height: 100,
        borderRadius: 50,
        backgroundColor: '#333',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 10,
        position: 'relative',
        borderWidth: 2,
        borderColor: '#00d4ff'
    },
    avatar: {
        width: 96,
        height: 96,
        borderRadius: 48,
    },
    editIconBadge: {
        position: 'absolute',
        bottom: 0,
        right: 0,
        backgroundColor: '#00d4ff',
        width: 30,
        height: 30,
        borderRadius: 15,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: '#1a1a1a'
    },
    roleText: {
        color: '#00d4ff',
        fontWeight: 'bold',
        letterSpacing: 1,
        fontSize: 12,
    },
    form: {
        width: '100%',
    },
    inputGroup: {
        marginBottom: 20,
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
    disabledInput: {
        opacity: 0.5,
        backgroundColor: '#222'
    },
    helperText: {
        color: '#555',
        fontSize: 12,
        marginTop: 5,
        fontStyle: 'italic'
    },
    saveButton: {
        backgroundColor: '#00d4ff',
        borderRadius: 10,
        paddingVertical: 14,
        alignItems: 'center',
        marginTop: 10,
    },
    disabledButton: {
        opacity: 0.7,
    },
    saveButtonText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 16,
    },
});
