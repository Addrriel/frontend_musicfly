import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, Image, Alert, ActivityIndicator, ScrollView, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { API_URL } from '../../constants/config';
import { Colors } from '../../constants/theme';
import { useColorScheme } from 'react-native';

// @ts-ignore: Deprecation handling if types are outdated
const MediaType = ImagePicker.MediaType || (ImagePicker as any).MediaTypeOptions;

interface UserProfile {
    _id: string;
    name: string;
    surname: string;
    email: string;
    image?: string;
}

export default function UserProfileScreen() {
    const router = useRouter();
    const colorScheme = useColorScheme();
    const theme = Colors[colorScheme ?? 'light'];

    const [user, setUser] = useState<UserProfile | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [name, setName] = useState('');
    const [surname, setSurname] = useState('');
    const [email, setEmail] = useState('');
    const [token, setToken] = useState<string | null>(null);

    const fetchProfile = async () => {
        try {
            const storedToken = await AsyncStorage.getItem('token');
            const storedUser = await AsyncStorage.getItem('user');

            if (!storedToken || !storedUser) {
                router.replace('/');
                return;
            }
            setToken(storedToken);

            // Use stored user initially, but we should probably fetch fresh data if there was an endpoint.
            // Since we lack a direct "get me" endpoint, we rely on what we have or refetch via login logic usually.
            // For now, let's use the stored user and assume it's up to date or update it manually.
            const parsedUser = JSON.parse(storedUser);
            setUser(parsedUser);
            setName(parsedUser.name);
            setSurname(parsedUser.surname);
            setEmail(parsedUser.email);

        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleUpdate = async () => {
        if (!user || !token) return;

        try {
            setSaving(true);
            const response = await fetch(`${API_URL}/update-user/${user._id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': token
                },
                body: JSON.stringify({ name, surname, email }) // email often ignored by backend but sent for completeness
            });

            const data = await response.json();

            if (response.ok) {
                // Update local storage
                const updatedUser = { ...user, name, surname };
                setUser(updatedUser);
                await AsyncStorage.setItem('user', JSON.stringify(updatedUser)); // BE returns { user: ... } which might lack image if not populated? 
                // Let's rely on manual merge if needed or what BE returns.
                // BE returns: res.status(200).send({ user: userUpdated });

                if (data.user) {
                    await AsyncStorage.setItem('user', JSON.stringify(data.user));
                    setUser(data.user);
                }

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
            mediaTypes: MediaType.Images,
            allowsEditing: true,
            aspect: [1, 1],
            quality: 1,
        });

        if (!result.canceled) {
            uploadImage(result.assets[0].uri);
        }
    };

    const uploadImage = async (uri: string) => {
        if (!user || !token) return;

        try {
            setSaving(true);
            const formData = new FormData();

            const filename = uri.split('/').pop() || 'image.jpg';
            const match = /\.(\w+)$/.exec(filename);
            const type = match ? `image/${match[1]}` : `image/jpeg`;

            // Fix for Android "Network request failed"
            const uploadUri = Platform.OS === 'ios' ? uri.replace('file://', '') : uri;

            formData.append('image', {
                uri: uploadUri,
                name: filename,
                type
            } as any);

            const response = await fetch(`${API_URL}/upload-image-user/${user._id}`, {
                method: 'POST',
                headers: {
                    'Authorization': token,
                    'Content-Type': 'multipart/form-data',
                },
                body: formData
            });

            const data = await response.json();

            if (response.ok) {
                // BE returns: res.status(200).send({ image: file_name, user: userUpdated });
                const updatedUser = data.user;
                setUser(updatedUser);
                await AsyncStorage.setItem('user', JSON.stringify(updatedUser));

                Alert.alert('Éxito', 'Imagen actualizada');
            } else {
                Alert.alert('Error', data.message || 'Error al subir imagen');
            }
        } catch (error) {
            console.error(error);
            Alert.alert('Error', 'Error al subir la imagen');
        } finally {
            setSaving(false);
        }
    };

    useEffect(() => {
        fetchProfile();
    }, []);

    if (loading) {
        return (
            <View style={[styles.center, { backgroundColor: theme.background }]}>
                <ActivityIndicator size="large" color={theme.spotifyRed} />
            </View>
        );
    }

    return (
        <ScrollView contentContainerStyle={[styles.container, { backgroundColor: theme.background }]}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={24} color={theme.text} />
                </TouchableOpacity>
                <Text style={[styles.title, { color: theme.text }]}>Mi Perfil</Text>
            </View>

            <View style={[styles.card, { backgroundColor: theme.cardBackground }]}>
                <View style={styles.imageSection}>
                    <TouchableOpacity onPress={pickImage} style={styles.avatarContainer}>
                        {user?.image && user.image !== 'null' ? (
                            <Image
                                source={{ uri: `${API_URL}/get-image-user/${user.image}` }}
                                style={styles.avatar}
                            />
                        ) : (
                            <Ionicons name="person" size={50} color={theme.icon} />
                        )}
                        <View style={[styles.editIconBadge, { backgroundColor: theme.spotifyRed, borderColor: theme.cardBackground }]}>
                            <Ionicons name="camera" size={14} color="#fff" />
                        </View>
                    </TouchableOpacity>
                </View>

                <View style={styles.form}>
                    <View style={styles.inputGroup}>
                        <Text style={[styles.label, { color: theme.icon }]}>Nombre</Text>
                        <TextInput
                            style={[styles.input, { backgroundColor: theme.background, color: theme.text, borderColor: theme.icon }]}
                            value={name}
                            onChangeText={setName}
                            placeholderTextColor={theme.icon}
                        />
                    </View>

                    <View style={styles.inputGroup}>
                        <Text style={[styles.label, { color: theme.icon }]}>Apellido</Text>
                        <TextInput
                            style={[styles.input, { backgroundColor: theme.background, color: theme.text, borderColor: theme.icon }]}
                            value={surname}
                            onChangeText={setSurname}
                            placeholderTextColor={theme.icon}
                        />
                    </View>

                    <View style={styles.inputGroup}>
                        <Text style={[styles.label, { color: theme.icon }]}>Email</Text>
                        <TextInput
                            style={[styles.input, styles.disabledInput, { backgroundColor: theme.background, color: theme.icon, borderColor: theme.icon }]}
                            value={email}
                            editable={false}
                        />
                        <Text style={[styles.helperText, { color: theme.icon }]}>El email no se puede cambiar</Text>
                    </View>

                    <TouchableOpacity
                        style={[styles.saveButton, { backgroundColor: theme.spotifyRed }, saving && styles.disabledButton]}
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
        padding: 20,
    },
    center: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 30,
        marginTop: 30,
    },
    backButton: {
        marginRight: 15,
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
    },
    card: {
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
        backgroundColor: '#ccc',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 10,
        position: 'relative',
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
        width: 30,
        height: 30,
        borderRadius: 15,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
    },
    form: {
        width: '100%',
    },
    inputGroup: {
        marginBottom: 20,
    },
    label: {
        marginBottom: 8,
        fontSize: 14,
        fontWeight: '500',
    },
    input: {
        borderRadius: 10,
        paddingHorizontal: 16,
        paddingVertical: 12,
        fontSize: 16,
        borderWidth: 1,
    },
    disabledInput: {
        opacity: 0.7,
    },
    helperText: {
        fontSize: 12,
        marginTop: 5,
        fontStyle: 'italic'
    },
    saveButton: {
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
