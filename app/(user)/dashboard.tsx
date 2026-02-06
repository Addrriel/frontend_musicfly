import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Image, Alert, ActivityIndicator } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { API_URL } from '../../constants/config';
import { Colors } from '../../constants/theme';
import MusicPlayer from '../../components/MusicPlayer';
import UserSidebar from '../../components/UserSidebar';
import { useColorScheme } from 'react-native';

interface Song {
    _id: string;
    title: string;
    number: number;
    duration: string;
    file: string;
    image: string;
    album: any;
}

interface User {
    _id: string;
    name: string;
    surname: string;
    email: string;
    image: string;
    favorites: string[]; // Array of Song IDs
}

export default function UserDashboard() {
    const router = useRouter();
    const colorScheme = useColorScheme();
    const theme = Colors[colorScheme ?? 'light'];

    // Data State
    const [allSongs, setAllSongs] = useState<Song[]>([]); // Store all fetched songs
    const [displayedSongs, setDisplayedSongs] = useState<Song[]>([]); // Store songs to show (filtered)

    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const [currentSong, setCurrentSong] = useState<Song | null>(null);
    const [token, setToken] = useState<string | null>(null);
    const [refreshing, setRefreshing] = useState(false);

    // UI State
    const [sidebarVisible, setSidebarVisible] = useState(false);
    const [activeTab, setActiveTab] = useState<'home' | 'favorites'>('home');

    const fetchData = async () => {
        try {
            const storedToken = await AsyncStorage.getItem('token');
            const storedUser = await AsyncStorage.getItem('user');

            if (!storedToken || !storedUser) {
                router.replace('/');
                return;
            }
            setToken(storedToken);

            const parsedUser = JSON.parse(storedUser);
            // Re-fetch user to get latest favorites
            fetchUserProfile(parsedUser._id, storedToken);

            // Fetch songs
            const songsResponse = await fetch(`${API_URL}/canciones`, {
                headers: {
                    'Authorization': storedToken
                }
            });

            const songsData = await songsResponse.json();
            if (songsResponse.ok) {
                setAllSongs(songsData.canciones);
                filterSongs(activeTab, songsData.canciones, parsedUser); // Initial filter
            }

        } catch (error) {
            console.error("Error fetching data", error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const fetchUserProfile = async (userId: string, authToken: string) => {
        // Assuming user stored in AsyncStorage is vaguely up to date, 
        // but we update state for immediate interaction
        const u = JSON.parse(await AsyncStorage.getItem('user') || '{}');
        setUser(u);
    };

    useFocusEffect(
        useCallback(() => {
            fetchData();
        }, [])
    );

    // Filter Logic
    const filterSongs = (tab: 'home' | 'favorites', songsToFilter = allSongs, currentUser = user) => {
        if (tab === 'home') {
            setDisplayedSongs(songsToFilter);
        } else if (tab === 'favorites' && currentUser) {
            const favs = songsToFilter.filter(song => currentUser.favorites?.includes(song._id));
            setDisplayedSongs(favs);
        }
        setActiveTab(tab);
    };

    // Trigger filter when tab or user/songs change (handled by effect or direct call)
    useEffect(() => {
        filterSongs(activeTab);
    }, [activeTab, user?.favorites, allSongs]);


    const handlePlay = (song: Song) => {
        setCurrentSong(song);
    };

    const handleNext = () => {
        if (!currentSong || displayedSongs.length === 0) return;
        const currentIndex = displayedSongs.findIndex(s => s._id === currentSong._id);
        const nextIndex = (currentIndex + 1) % displayedSongs.length;
        setCurrentSong(displayedSongs[nextIndex]);
    };

    const handlePrev = () => {
        if (!currentSong || displayedSongs.length === 0) return;
        const currentIndex = displayedSongs.findIndex(s => s._id === currentSong._id);
        const prevIndex = (currentIndex - 1 + displayedSongs.length) % displayedSongs.length;
        setCurrentSong(displayedSongs[prevIndex]);
    };

    const toggleFavorite = async (songId: string) => {
        if (!user || !token) return;

        const isFav = user.favorites.includes(songId);
        const url = `${API_URL}/${isFav ? 'remove-favorite' : 'add-favorite'}/${user._id}`;

        // Optimistic update
        const newFavorites = isFav
            ? user.favorites.filter(id => id !== songId)
            : [...user.favorites, songId];

        const newUser = { ...user, favorites: newFavorites };
        setUser(newUser);
        await AsyncStorage.setItem('user', JSON.stringify(newUser));

        try {
            const response = await fetch(url, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': token
                },
                body: JSON.stringify({ songId })
            });

            if (!response.ok) {
                // Revert if failed
                setUser({ ...user });
                Alert.alert("Error", "Could not update favorites");
            }
        } catch (error) {
            console.error(error);
            setUser({ ...user });
        }
    };

    const handleLogout = async () => {
        try {
            await AsyncStorage.clear();
            router.replace('/');
        } catch (e) {
            console.error("Logout error", e);
        }
    };

    const renderSongItem = ({ item }: { item: Song }) => {
        const isFav = user?.favorites?.includes(item._id);
        const isPlaying = currentSong?._id === item._id;

        return (
            <TouchableOpacity
                style={[styles.songItem, { backgroundColor: theme.cardBackground }]}
                onPress={() => handlePlay(item)}
            >
                <Image
                    source={{ uri: `${API_URL}/get-image-cancion/${item.image}` }}
                    style={styles.songImage}
                />
                <View style={styles.songInfo}>
                    <Text style={[styles.songTitle, { color: isPlaying ? theme.spotifyRed : theme.text }]}>
                        {item.title}
                    </Text>
                    <Text style={[styles.songDuration, { color: theme.icon }]}>
                        {item.duration}
                    </Text>
                </View>
                <TouchableOpacity onPress={() => toggleFavorite(item._id)}>
                    <Ionicons
                        name={isFav ? "heart" : "heart-outline"}
                        size={24}
                        color={isFav ? theme.spotifyRed : theme.icon}
                    />
                </TouchableOpacity>
            </TouchableOpacity>
        );
    };

    if (loading) {
        return (
            <View style={[styles.container, { backgroundColor: theme.background, justifyContent: 'center' }]}>
                <ActivityIndicator size="large" color={theme.spotifyRed} />
            </View>
        );
    }

    return (
        <View style={[styles.container, { backgroundColor: theme.background }]}>

            {/* Header with Hamburger */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => setSidebarVisible(true)} style={styles.menuButton}>
                    <Ionicons name="menu" size={30} color={theme.text} />
                </TouchableOpacity>
                <Text style={[styles.headerTitle, { color: theme.text }]}>
                    {activeTab === 'home' ? 'Musicfly' : 'Mis Favoritos'}
                </Text>
                <View style={{ width: 30 }} />{/* Spacer for centering */}
            </View>

            {/* Content */}
            <FlatList
                data={displayedSongs}
                renderItem={renderSongItem}
                keyExtractor={item => item._id}
                contentContainerStyle={{ paddingBottom: 100 }} // Space for player
                onRefresh={fetchData}
                refreshing={refreshing}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <Text style={{ color: theme.icon }}>No songs found.</Text>
                    </View>
                }
            />

            {/* Music Player Bar - Always visible if song selected */}
            <MusicPlayer
                currentSong={currentSong}
                onNext={handleNext}
                onPrev={handlePrev}
            />

            {/* Sidebar Modal */}
            <UserSidebar
                isVisible={sidebarVisible}
                onClose={() => setSidebarVisible(false)}
                user={user}
                activeTab={activeTab}
                onNavigate={(tab) => {
                    filterSongs(tab); // Set tab and filter right away
                }}
                onLogout={handleLogout}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        paddingTop: 50,
        paddingHorizontal: 20,
        paddingBottom: 20,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    menuButton: {
        zIndex: 10,
    },
    headerTitle: {
        fontSize: 24,
        fontWeight: 'bold',
    },
    songItem: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 10,
        marginHorizontal: 20,
        marginBottom: 10,
        borderRadius: 8,
    },
    songImage: {
        width: 50,
        height: 50,
        borderRadius: 4,
    },
    songInfo: {
        flex: 1,
        marginLeft: 15,
    },
    songTitle: {
        fontSize: 16,
        fontWeight: '600',
    },
    songDuration: {
        fontSize: 14,
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 50,
    }
});
