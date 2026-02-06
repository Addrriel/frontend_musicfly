import React, { useState, useEffect } from 'react';
import { View, Text, Modal, StyleSheet, TouchableOpacity, TextInput, ActivityIndicator, Alert, ScrollView, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';

interface SongModalProps {
    visible: boolean;
    song?: any; // undefined -> Create, object -> Edit
    onClose: () => void;
    onSubmit: (songData: any, audioFile: any, imageFile: any) => Promise<void>;
}

export default function SongModal({ visible, song, onClose, onSubmit }: SongModalProps) {
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [duration, setDuration] = useState('');
    const [year, setYear] = useState('');
    const [genre, setGenre] = useState('');
    const [artist, setArtist] = useState(''); // Simple string for now, or Object ID if select implemented

    // Files
    const [audioFile, setAudioFile] = useState<any>(null);
    const [imageFile, setImageFile] = useState<any>(null);

    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (song) {
            setName(song.name);
            setDescription(song.description);
            setDuration(song.duration);
            setYear(song.year);
            setGenre(song.genre);
            // Handle artist object or string
            setArtist(typeof song.artist === 'object' ? song.artist?.name || '' : song.artist || '');
            setAudioFile(null); // Reset files on open
            setImageFile(null);
        } else {
            setName('');
            setDescription('');
            setDuration('');
            setYear('');
            setGenre('');
            setArtist('');
            setAudioFile(null);
            setImageFile(null);
        }
    }, [song, visible]);

    const pickAudio = async () => {
        try {
            const result = await DocumentPicker.getDocumentAsync({
                type: ['audio/*'],
                copyToCacheDirectory: true
            });

            if (!result.canceled) {
                setAudioFile(result.assets[0]);
            }
        } catch (err) {
            Alert.alert('Error', 'No se pudo seleccionar el archivo de audio');
        }
    };

    const pickImage = async () => {
        // @ts-ignore
        const MediaType = ImagePicker.MediaType || ImagePicker.MediaTypeOptions;
        let result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: MediaType.Images,
            allowsEditing: true,
            aspect: [1, 1],
            quality: 1,
        });

        if (!result.canceled) {
            setImageFile(result.assets[0]);
        }
    };

    const handleSubmit = async () => {
        if (!name || !description || !genre) {
            Alert.alert('Error', 'Nombre, Descripción y Género son obligatorios');
            return;
        }

        // For Create mode, Audio is mandatory (usually), but maybe optional if added later. 
        // Let's enforce it for "integrity" unless editing.
        // if (!song && !audioFile) {
        //      Alert.alert('Error', 'Debes subir un archivo de audio para nuevas canciones');
        //      return;
        // }

        const songData = {
            name,
            description,
            duration,
            year,
            genre,
            artist,
        };

        setLoading(true);
        try {
            await onSubmit(songData, audioFile, imageFile);
            onClose();
        } catch (error) {
            // Handled by parent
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
                            {song ? 'Editar Canción' : 'Nueva Canción'}
                        </Text>
                        <TouchableOpacity onPress={onClose}>
                            <Ionicons name="close" size={24} color="#fff" />
                        </TouchableOpacity>
                    </View>

                    <ScrollView style={styles.form}>
                        {/* Meta Data */}
                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>Título</Text>
                            <TextInput style={styles.input} value={name} onChangeText={setName} placeholder="Nombre de la canción" placeholderTextColor="#666" />
                        </View>
                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>Artista</Text>
                            <TextInput style={styles.input} value={artist} onChangeText={setArtist} placeholder="Nombre del artista" placeholderTextColor="#666" />
                        </View>
                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>Descripción</Text>
                            <TextInput style={[styles.input, { height: 80 }]} value={description} onChangeText={setDescription} placeholder="Descripción breve" placeholderTextColor="#666" multiline />
                        </View>
                        <View style={styles.row}>
                            <View style={[styles.inputGroup, { flex: 1, marginRight: 10 }]}>
                                <Text style={styles.label}>Género</Text>
                                <TextInput style={styles.input} value={genre} onChangeText={setGenre} placeholder="Pop, Rock..." placeholderTextColor="#666" />
                            </View>
                            <View style={[styles.inputGroup, { flex: 1 }]}>
                                <Text style={styles.label}>Año</Text>
                                <TextInput style={styles.input} value={year} onChangeText={setYear} placeholder="2023" placeholderTextColor="#666" keyboardType="numeric" />
                            </View>
                        </View>
                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>Duración</Text>
                            <TextInput style={styles.input} value={duration} onChangeText={setDuration} placeholder="3:45" placeholderTextColor="#666" />
                        </View>

                        {/* File Uploads */}
                        <Text style={styles.sectionTitle}>Archivos Multimedia</Text>

                        <View style={styles.fileRow}>
                            <TouchableOpacity style={[styles.fileButton, audioFile && styles.fileSelected]} onPress={pickAudio}>
                                <Ionicons name="musical-note" size={20} color={audioFile ? "#fff" : "#00d4ff"} />
                                <Text style={[styles.fileButtonText, audioFile && styles.fileSelectedText]}>
                                    {audioFile ? 'Audio Seleccionado' : (song?.file ? 'Cambiar Audio' : 'Seleccionar Audio')}
                                </Text>
                            </TouchableOpacity>
                        </View>
                        {audioFile && <Text style={styles.fileName}>{audioFile.name}</Text>}

                        <View style={styles.fileRow}>
                            <TouchableOpacity style={[styles.fileButton, imageFile && styles.fileSelected]} onPress={pickImage}>
                                <Ionicons name="image" size={20} color={imageFile ? "#fff" : "#00d4ff"} />
                                <Text style={[styles.fileButtonText, imageFile && styles.fileSelectedText]}>
                                    {imageFile ? 'Imagen Seleccionada' : (song?.image ? 'Cambiar Imagen' : 'Seleccionar Imagen')}
                                </Text>
                            </TouchableOpacity>
                        </View>
                        {imageFile && <Text style={styles.fileName}>Imagen seleccionada</Text>}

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
                                {song ? 'Guardar Cambios' : 'Crear Canción'}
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
        maxHeight: '80%',
        backgroundColor: '#1a1a1a',
        borderRadius: 20,
        padding: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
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
    },
    row: {
        flexDirection: 'row',
    },
    inputGroup: {
        marginBottom: 12,
    },
    label: {
        color: '#aaa',
        marginBottom: 6,
        fontSize: 14,
        fontWeight: '500',
    },
    input: {
        backgroundColor: '#2a2a2a',
        borderRadius: 8,
        color: '#fff',
        paddingHorizontal: 12,
        paddingVertical: 10,
        fontSize: 15,
        borderWidth: 1,
        borderColor: '#333'
    },
    sectionTitle: {
        color: '#fff',
        fontWeight: 'bold',
        marginTop: 10,
        marginBottom: 10,
        fontSize: 16
    },
    fileRow: {
        marginBottom: 10
    },
    fileButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: '#00d4ff',
        padding: 12,
        borderRadius: 8,
        borderStyle: 'dashed'
    },
    fileSelected: {
        backgroundColor: '#00d4ff',
        borderStyle: 'solid'
    },
    fileButtonText: {
        color: '#00d4ff',
        marginLeft: 10,
        fontWeight: '600'
    },
    fileSelectedText: {
        color: '#fff'
    },
    fileName: {
        color: '#aaa',
        fontSize: 12,
        marginBottom: 10,
        marginLeft: 5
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
