import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Audio } from 'expo-av';
import { Ionicons } from '@expo/vector-icons';
import { API_URL } from '../constants/config';

interface Song {
    _id: string;
    title: string;
    number: number; // Assuming track number
    duration: string;
    file: string; // Filename for audio
    album: any; // Simplified for now
}

interface MusicPlayerProps {
    currentSong: Song | null;
    onClose?: () => void;
    onNext?: () => void;
    onPrev?: () => void;
}

export default function MusicPlayer({ currentSong, onClose, onNext, onPrev }: MusicPlayerProps) {
    const [sound, setSound] = useState<Audio.Sound | null>(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [isLooping, setIsLooping] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [position, setPosition] = useState(0); // ms
    const [duration, setDuration] = useState(0); // ms

    useEffect(() => {
        return () => {
            if (sound) {
                sound.unloadAsync();
            }
        };
    }, [sound]);

    useEffect(() => {
        if (currentSong) {
            loadSound();
        }
    }, [currentSong]);

    const loadSound = async () => {
        if (sound) {
            await sound.unloadAsync();
        }

        setIsLoading(true);
        // Construct URL: API_URL + /get-file-cancion/ + filename
        const uri = `${API_URL}/get-file-cancion/${currentSong?.file}`;

        try {
            const { sound: newSound } = await Audio.Sound.createAsync(
                { uri },
                { shouldPlay: true, isLooping }
            );
            setSound(newSound);
            setIsPlaying(true);

            newSound.setOnPlaybackStatusUpdate((status) => {
                if (status.isLoaded) {
                    setDuration(status.durationMillis || 0);
                    setPosition(status.positionMillis);
                    setIsPlaying(status.isPlaying);
                    setIsLooping(status.isLooping);

                    if (status.didJustFinish && !status.isLooping) {
                        setIsPlaying(false);
                        // Optional: Auto next could go here
                    }
                }
            });

        } catch (error) {
            console.error("Error loading sound:", error);
        } finally {
            setIsLoading(false);
        }
    };

    const togglePlayPause = async () => {
        if (!sound) return;
        if (isPlaying) {
            await sound.pauseAsync();
        } else {
            await sound.playAsync();
        }
    };

    const toggleLoop = async () => {
        if (!sound) return;
        await sound.setIsLoopingAsync(!isLooping);
        setIsLooping(!isLooping);
    };

    const formatTime = (millis: number) => {
        const totalSeconds = Math.floor(millis / 1000);
        const minutes = Math.floor(totalSeconds / 60);
        const seconds = totalSeconds % 60;
        return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
    };

    if (!currentSong) return null;

    return (
        <View style={styles.container}>
            <View style={styles.infoContainer}>
                <Text style={styles.title} numberOfLines={1}>{currentSong.title}</Text>
                <Text style={styles.artist}>Playing Now</Text>
            </View>

            <View style={styles.controls}>
                <TouchableOpacity onPress={onPrev}>
                    <Ionicons name="play-skip-back" size={30} color="#fff" />
                </TouchableOpacity>

                <TouchableOpacity onPress={togglePlayPause} style={styles.playButton}>
                    {isLoading ? (
                        <ActivityIndicator color="#000" />
                    ) : (
                        <Ionicons name={isPlaying ? "pause" : "play"} size={30} color="#000" />
                    )}
                </TouchableOpacity>

                <TouchableOpacity onPress={onNext}>
                    <Ionicons name="play-skip-forward" size={30} color="#fff" />
                </TouchableOpacity>

                <TouchableOpacity onPress={toggleLoop} style={[styles.loopButton, isLooping && styles.activeLoop]}>
                    <Ionicons name="repeat" size={24} color={isLooping ? "#E50914" : "#fff"} />
                </TouchableOpacity>
            </View>

            <View style={styles.progressContainer}>
                <Text style={styles.timeText}>{formatTime(position)}</Text>
                <View style={styles.progressBar}>
                    <View style={[styles.progressFill, { width: `${(position / (duration || 1)) * 100}%` }]} />
                </View>
                <Text style={styles.timeText}>{formatTime(duration)}</Text>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: '#1E1E1E', // Dark grey/block
        padding: 10,
        borderTopWidth: 2,
        borderTopColor: '#E50914', // Red border top
        flexDirection: 'column',
    },
    infoContainer: {
        marginBottom: 10,
        alignItems: 'center',
    },
    title: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
    artist: {
        color: '#ccc',
        fontSize: 12,
    },
    controls: {
        flexDirection: 'row',
        justifyContent: 'space-evenly',
        alignItems: 'center',
        marginBottom: 10,
    },
    playButton: {
        backgroundColor: '#E50914', // Netflix/Spotify Red
        padding: 10,
        borderRadius: 50,
        width: 50,
        height: 50,
        justifyContent: 'center',
        alignItems: 'center',
    },
    loopButton: {
        padding: 5,
    },
    activeLoop: {
        // visual feedback handled by color
    },
    progressContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    timeText: {
        color: '#ccc',
        fontSize: 10,
        width: 35,
        textAlign: 'center',
    },
    progressBar: {
        flex: 1,
        height: 4,
        backgroundColor: '#333',
        borderRadius: 2,
        marginHorizontal: 10,
        overflow: 'hidden',
    },
    progressFill: {
        height: '100%',
        backgroundColor: '#E50914',
    },
});
