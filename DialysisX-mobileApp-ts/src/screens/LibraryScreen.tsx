import {useCallback, useState} from 'react';
import {Dimensions, FlatList, Pressable, SafeAreaView, StyleSheet, Text, View} from 'react-native';
import {useFocusEffect} from '@react-navigation/native';
import Ionicons from '@expo/vector-icons/Ionicons';
import {Background} from '../components/Background';
import {CreateLobbyModal} from '../components/CreateLobbyModal';
import {LibraryVideo} from '../components/LibraryVideo';
import {SettingsButton} from '../components/customButtons/SettingsButton';
import {SettingsModal} from '../components/SettingsModal';
import {VideoModal} from '../components/VideoModal';
import {LibraryScreenProps} from './screenTypes';
import {logoutUseCase} from '../useCases/auth/authUseCases';
import {getLobbiesUseCase, getLobbyVideosUseCase, joinLobbyUseCase} from "../useCases/lobby/lobbyUseCases";
import {LobbyGame} from "../models/LobbyGame";
import {GameVideo} from "../models/GameVideo";

type LobbyListItem = {
    lobby: LobbyGame;
    video: GameVideo | null;
};

const LOBBY_REFRESH_INTERVAL_MS = 3000;

export function LibraryScreen({navigation, onLogoutSuccess}: LibraryScreenProps) {
    const [isSettingOpened, setIsSettingOpened] = useState(false);
    const [isCreateLobbyOpened, setIsCreateLobbyOpened] = useState(false);
    const [isVideoModalOpened, setIsVideoModalOpened] = useState(false);
    const [lobbyItems, setLobbyItems] = useState<LobbyListItem[]>([]);
    const [selectedLobby, setSelectedLobby] = useState<LobbyListItem | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isJoining, setIsJoining] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const loadLobbies = useCallback(async (showLoading: boolean, isActive: () => boolean): Promise<void> => {
        if (showLoading) {
            setIsLoading(true);
        }

        const [lobbiesResult, videosResult] = await Promise.all([
            getLobbiesUseCase(),
            getLobbyVideosUseCase(),
        ]);

        if (!isActive()) return;

        if (showLoading) {
            setIsLoading(false);
        }

        if (!lobbiesResult.ok) {
            setError(lobbiesResult.error.message);
            return;
        }

        if (!videosResult.ok) {
            setError(videosResult.error.message);
            return;
        }

        const videoById = new Map(videosResult.value.map((video) => [video.id, video]));
        const mappedLobbyItems = lobbiesResult.value.map((lobby) => ({
            lobby,
            video: videoById.get(lobby.videoId) ?? null,
        }));

        setLobbyItems(mappedLobbyItems);
        setError(null);
    }, []);

    useFocusEffect(
        useCallback(() => {
            let isActive = true;

            void loadLobbies(true, () => isActive);

            const intervalId = setInterval(() => {
                void loadLobbies(false, () => isActive);
            }, LOBBY_REFRESH_INTERVAL_MS);

            return () => {
                isActive = false;
                clearInterval(intervalId);
            };
        }, [loadLobbies])
    );

    function openLobbyModal(item: LobbyListItem): void {
        if (!item.lobby.id) {
            setError('Lobby is missing an identifier.');
            return;
        }

        setError(null);
        setSelectedLobby(item);
        setIsVideoModalOpened(true);
    }

    async function joinRoute(): Promise<void> {
        if (!selectedLobby) {
            setError('Choose a lobby first.');
            return;
        }

        setIsJoining(true);
        setError(null);

        const result = await joinLobbyUseCase({
            gameId: selectedLobby.lobby.id,
            userId: '',
        });

        setIsJoining(false);

        if (!result.ok) {
            setError(result.error.message);
            return;
        }

        setIsVideoModalOpened(false);
        navigation.navigate('Lobby', {
            mode: 'joined',
            lobbyId: result.value.id,
            sessionId: result.value.id.toString(),
            title: selectedLobby.video?.routeName ?? `Lobby #${result.value.id}`,
        });
    }

    async function logout(): Promise<void> {
        await logoutUseCase();
        onLogoutSuccess();
    }

    function getEmptyText(): string {
        if (isLoading) return 'Loading lobbies...';
        if (error) return error;
        return 'No active lobbies available.';
    }

    return (
        <Background>
            <SafeAreaView style={styles.rootContainer}>
                <View style={styles.topContainer}>
                    <Text style={styles.text}>Library:</Text>
                    <View style={styles.topButtons}>
                        <Pressable
                            android_ripple={{color: '#1749aa'}}
                            style={({pressed}) => [styles.iconButton, pressed && styles.pressed]}
                            onPress={() => setIsCreateLobbyOpened(true)}
                        >
                            <Ionicons name="add" size={32} color="#fff" />
                        </Pressable>
                        <SettingsButton onPress={() => setIsSettingOpened(true)} />
                    </View>
                </View>

                <View style={styles.disclaimerBanner}>
                    <Ionicons name="information-circle-outline" size={22} color="#0015FF" />
                    <View style={styles.disclaimerTextContainer}>
                        <Text style={styles.disclaimerTitle}>Not seeing your game?</Text>
                        <Text style={styles.disclaimerText}>
                            Make sure you are linked to the web. Scan the QR code again in the settings menu.
                        </Text>
                    </View>
                </View>

                <FlatList
                    data={lobbyItems}
                    keyExtractor={(item) => item.lobby.id.toString()}
                    numColumns={3}
                    contentContainerStyle={styles.listContent}
                    columnWrapperStyle={styles.columnWrapper}
                    ListEmptyComponent={
                        <View style={styles.emptyContainer}>
                            <Text style={styles.emptyText}>{getEmptyText()}</Text>
                        </View>
                    }
                    renderItem={({item}) => (
                        <View style={styles.gridItem}>
                            <LibraryVideo
                                lobby={item.lobby}
                                video={item.video}
                                onPress={() => openLobbyModal(item)}
                            />
                        </View>
                    )}
                />

                <SettingsModal
                    isVisible={isSettingOpened}
                    setIsVisible={setIsSettingOpened}
                    onProfilePress={() => navigation.navigate('Profile')}
                    onLeaderBoardPress={() => navigation.navigate('Leaderboard')}
                    onScanQrPress={() => navigation.navigate('Camera')}
                    onLogoutPress={() => {
                        void logout();
                    }}
                />

                <CreateLobbyModal
                    isVisible={isCreateLobbyOpened}
                    setIsVisible={setIsCreateLobbyOpened}
                    onLobbyCreated={(lobbyId, title) => {
                        navigation.navigate('Lobby', {
                            mode: 'created',
                            lobbyId,
                            title,
                        });
                    }}
                />

                <VideoModal
                    isVisible={isVideoModalOpened}
                    setIsVisible={() => setIsVideoModalOpened(false)}
                    lobby={selectedLobby?.lobby ?? null}
                    video={selectedLobby?.video ?? null}
                    onJoinPress={() => void joinRoute()}
                    isJoining={isJoining}
                    error={error}
                />
            </SafeAreaView>
        </Background>
    );
}

const styles = StyleSheet.create({
    rootContainer: {
        flex: 1,
        margin: 12,
        flexDirection: 'column',
        gap: 20,
    },
    topContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    text: {
        fontSize: 32,
        fontWeight: 'bold',
        marginLeft: 20,
    },
    topButtons: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    iconButton: {
        backgroundColor: '#2a5fd5',
        width: 64,
        height: 64,
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 4,
        shadowColor: '#000000',
        shadowOffset: {width: 0, height: 2},
        shadowOpacity: 0.2,
        shadowRadius: 4,
        borderRadius: 100,
        margin: 4,
    },
    pressed: {
        opacity: 0.75,
    },
    listContent: {
        paddingHorizontal: 10,
        paddingBottom: 12,
    },
    columnWrapper: {
        gap: 10,
        marginBottom: 20,
    },
    gridItem: {
        width: (Dimensions.get('window').width - (12 * 3) - (8 * 3)) / 3,
    },
    emptyContainer: {
        padding: 20,
    },
    emptyText: {
        fontSize: 16,
        fontWeight: '600',
        textAlign: 'center',
    },
    disclaimerBanner: {
        flexDirection: 'row',
        backgroundColor: 'rgba(0, 21, 255, 0.1)',
        padding: 14,
        borderRadius: 12,
        marginHorizontal: 24,
        marginBottom: 20,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: 'rgba(0, 21, 255, 0.3)',
    },
    disclaimerTextContainer: {
        marginLeft: 12,
        flex: 1,
    },
    disclaimerTitle: {
        color: '#000000',
        fontSize: 14,
        fontWeight: 'bold',
        marginBottom: 2,
    },
    disclaimerText: {
        color: '#000000',
        fontSize: 13,
        lineHeight: 18,
    },
});
