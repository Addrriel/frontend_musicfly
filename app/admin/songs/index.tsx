import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View, FlatList, ActivityIndicator, Alert, TouchableOpacity, Image, Platform } from 'react-native';
import { API_URL } from '@/constants/config';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import SongModal from '@/components/admin/SongModal';

interface Song {
    _id: string;
    name: string;
    artist: any; // Can be string or object if populated
    description: string;
    duration: string;
    genre: string;
    year: string;
    image: string;
    file: string;
}

export default function SongsScreen() {
    const [songs, setSongs] = useState<Song[]>([]);
    const [loading, setLoading] = useState(true);
    const [modalVisible, setModalVisible] = useState(false);
    const [selectedSong, setSelectedSong] = useState<Song | undefined>(undefined);
    const router = useRouter();

    const fetchSongs = async () => {
        try {
            const token = await AsyncStorage.getItem('token');
            if (!token) {
                Alert.alert('Error', 'No estás autenticado');
                router.replace('/');
                return;
            }

            const response = await fetch(`${API_URL}/canciones`, {
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                }
            });

            const data = await response.json();

            if (response.ok) {
                if (data.canciones) {
                    setSongs(data.canciones);
                } else {
                    setSongs([]);
                }
            } else {
                Alert.alert('Error', data.message || 'Error al obtener canciones');
            }
        } catch (error) {
            console.error(error);
            Alert.alert('Error', 'Error de conexión');
        } finally {
            setLoading(false);
        }
    };

    const handleSongSubmit = async (songData: any, audioFile: any, imageFile: any) => {
        try {
            const token = await AsyncStorage.getItem('token');
            let songId = selectedSong?._id;

            // 1. Create or Update Metadata
            let url = songId ? `${API_URL}/admin/cancion/${songId}` : `${API_URL}/admin/cancion`;
            let method = songId ? 'PUT' : 'POST';

            let response = await fetch(url, {
                method: method,
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(songData)
            });
            let data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Error al guardar metadatos');
            }

            if (!songId) {
                songId = data.cancion._id; // Get new ID
            }

            // 2. Upload Audio if present
            if (audioFile) {
                const formData = new FormData();
                // Fix Android URI
                const uploadUri = Platform.OS === 'ios' ? audioFile.uri.replace('file://', '') : audioFile.uri;
                formData.append('file', {
                    uri: uploadUri,
                    name: audioFile.name,
                    type: audioFile.mimeType || 'audio/mpeg'
                } as any);

                let audioRes = await fetch(`${API_URL}/admin/upload-file-cancion/${songId}`, {
                    method: 'POST',
                    headers: { 'Authorization': `Bearer ${token}` },
                    body: formData
                });
                if (!audioRes.ok) throw new Error('Error al subir audio');
            }

            // 3. Upload Image if present
            if (imageFile) {
                const formData = new FormData();
                const filename = imageFile.uri.split('/').pop() || 'image.jpg';
                const match = /\.(\w+)$/.exec(filename);
                const type = match ? `image/${match[1]}` : `image/jpeg`;
                const uploadUri = Platform.OS === 'ios' ? imageFile.uri.replace('file://', '') : imageFile.uri;

                formData.append('image', {
                    uri: uploadUri,
                    name: filename,
                    type: type
                } as any);

                let imageRes = await fetch(`${API_URL}/admin/upload-image-cancion/${songId}`, {
                    method: 'POST',
                    headers: { 'Authorization': `Bearer ${token}` },
                    body: formData
                });
                if (!imageRes.ok) throw new Error('Error al subir imagen');
            }

            Alert.alert('Éxito', songId === selectedSong?._id ? 'Canción actualizada' : 'Canción creada');
            fetchSongs();

        } catch (error: any) {
            Alert.alert('Error', error.message || 'Ocurrió un error inesperado');
            throw error;
        }
    };

    const confirmDelete = (song: Song) => {
        Alert.alert(
            'Eliminar Canción',
            `¿Estás seguro de que quieres eliminar "${song.name}"?`,
            [
                { text: 'Cancelar', style: 'cancel' },
                { text: 'Eliminar', style: 'destructive', onPress: () => handleDelete(song._id) }
            ]
        );
    };

    const handleDelete = async (id: string) => {
        try {
            const token = await AsyncStorage.getItem('token');
            const response = await fetch(`${API_URL}/admin/cancion/${id}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (response.ok) {
                Alert.alert('Éxito', 'Canción eliminada');
                setSongs(prev => prev.filter(s => s._id !== id));
            } else {
                Alert.alert('Error', 'No se pudo eliminar la canción');
            }
        } catch (error) {
            Alert.alert('Error', 'Error de conexión');
        }
    };

    const openCreate = () => {
        setSelectedSong(undefined);
        setModalVisible(true);
    };

    const openEdit = (song: Song) => {
        setSelectedSong(song);
        setModalVisible(true);
    };

    const getImageUrl = (imageFile?: string) => {
        if (!imageFile || imageFile === 'null') return null;
        return `${API_URL}/get-image-cancion/${imageFile}`;
    };

    useEffect(() => {
        fetchSongs();
    }, []);

    const renderItem = ({ item }: { item: Song }) => (
        <View style={styles.card}>
            <View style={styles.iconContainer}>
                {item.image && item.image !== 'null' ? (
                    <Image source={{ uri: getImageUrl(item.image)! }} style={styles.albumArt} />
                ) : (
                    <Ionicons name="musical-note" size={24} color="#fff" />
                )}
            </View>
            <View style={styles.infoContainer}>
                <Text style={styles.titleItem}>{item.name}</Text>
                <Text style={styles.artist}>
                    {typeof item.artist === 'object' && item.artist?.name ? item.artist.name : item.artist || 'Desconocido'}
                </Text>
                <Text style={styles.genre}>{item.genre} • {item.duration}</Text>
            </View>
            <View style={styles.actions}>
                <TouchableOpacity style={styles.actionButton} onPress={() => openEdit(item)}>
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
                <Text style={styles.title}>Gestión de Canciones</Text>
                <TouchableOpacity style={styles.addButton} onPress={openCreate}>
                    <Ionicons name="cloud-upload" size={24} color="#fff" />
                    <Text style={styles.addButtonText}>Subir</Text>
                </TouchableOpacity>
            </View>

            <FlatList
                data={songs}
                renderItem={renderItem}
                keyExtractor={(item) => item._id}
                contentContainerStyle={styles.listContent}
                ListEmptyComponent={<Text style={styles.emptyText}>No hay canciones disponibles.</Text>}
            />

            <SongModal
                visible={modalVisible}
                song={selectedSong}
                onClose={() => setModalVisible(false)}
                onSubmit={handleSongSubmit}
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
        backgroundColor: '#2979FF',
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
    iconContainer: {
        width: 50,
        height: 50,
        borderRadius: 8,
        backgroundColor: '#333',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 15,
        overflow: 'hidden'
    },
    albumArt: {
        width: '100%',
        height: '100%'
    },
    infoContainer: {
        flex: 1,
    },
    titleItem: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 2,
    },
    artist: {
        color: '#ccc',
        fontSize: 14,
        marginBottom: 2,
    },
    genre: {
        color: '#666',
        fontSize: 12,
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
