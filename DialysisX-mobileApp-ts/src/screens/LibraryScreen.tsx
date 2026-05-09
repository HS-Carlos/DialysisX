import {useEffect, useState} from 'react';
import {Dimensions, FlatList, Pressable, SafeAreaView, StyleSheet, Text, View} from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import {useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {Background} from '../components/Background';
import {CreateLobbyModal} from '../components/CreateLobbyModal';
import {LibraryVideo} from '../components/LibraryVideo';
import {SettingsButton} from '../components/customButtons/SettingsButton';
import {SettingsModal} from '../components/SettingsModal';
import {VideoModal} from '../components/VideoModal';
import {getRoutes, selectRoute} from '../api/routesApi';
import {getWebSessionStatus} from '../api/authApi';
import {memoryStore, secureAuthStore} from '../api/apiClient/apiClients';
import {NavigationParamList} from '../navigation/NavigationParamList';
import {VideoRoute} from '../models/VideoRoute';

type LibraryNavigation = NativeStackNavigationProp<NavigationParamList, 'Library'>;

type LibraryScreenProps = {
    onLogoutSuccess: () => void;
};

export function LibraryScreen({onLogoutSuccess}: LibraryScreenProps) {
    const navigation = useNavigation<LibraryNavigation>();
    const [isSettingOpened, setIsSettingOpened] = useState(false);
    const [isCreateLobbyOpened, setIsCreateLobbyOpened] = useState(false);
    const [isVideoModalOpened, setIsVideoModalOpened] = useState(false);
    const [routes, setRoutes] = useState<VideoRoute[]>([]);
    const [selectedRoute, setSelectedRoute] = useState<VideoRoute | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isJoining, setIsJoining] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        void loadRoutes();
    }, []);

    async function loadRoutes(): Promise<void> {
        setIsLoading(true);
        setError(null);

        const result = await getRoutes();

        setIsLoading(false);

        if (!result.ok) {
            setError(result.error.message);
            return;
        }

        setRoutes(result.value);
    }

    function openRouteModal(routeItem: VideoRoute): void {
        if (!routeItem.id) {
            setError('Route is missing an identifier.');
            return;
        }

        setError(null);
        setSelectedRoute(routeItem);
        setIsVideoModalOpened(true);
    }

    async function joinRoute(): Promise<void> {
        if (!selectedRoute?.id) {
            setError('Selected route is missing an identifier.');
            return;
        }

        setIsJoining(true);
        setError(null);

        const webSessionResult = await getWebSessionStatus();

        if (!webSessionResult.ok) {
            setIsJoining(false);
            setError(webSessionResult.error.message);
            return;
        }

        if (!webSessionResult.value.isAuthenticated) {
            setIsJoining(false);
            setError('Scan the QR code on the web before joining a lobby.');
            return;
        }

        const result = await selectRoute(selectedRoute.id);

        setIsJoining(false);

        if (!result.ok) {
            setError(result.error.message);
            return;
        }

        setIsVideoModalOpened(false);
        navigation.navigate('Lobby', {
            mode: 'joined',
            sessionId: selectedRoute.id,
            title: selectedRoute.city || selectedRoute.routeName || 'Route',
        });
    }

    async function logout(): Promise<void> {
        memoryStore.clearAccessToken();
        await secureAuthStore.clearUsernameAsync();
        await secureAuthStore.clearRefreshTokenAsync();

        onLogoutSuccess();
    }

    function getEmptyText(): string {
        if (isLoading) return 'Loading routes...';
        if (error) return error;
        return 'No routes available.';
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

                <FlatList
                    data={routes}
                    keyExtractor={(item, index) => item.id ?? `${item.routeName ?? 'route'}-${index}`}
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
                            <LibraryVideo route={item} onPress={openRouteModal} />
                        </View>
                    )}
                />

                <SettingsModal
                    isVisible={isSettingOpened}
                    setIsVisible={setIsSettingOpened}
                    onProfilePress={() => navigation.navigate('Profile')}
                    onLeaderBoardPress={() => navigation.navigate('LiveResults')}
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
                    setIsVisible={setIsVideoModalOpened}
                    route={selectedRoute}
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
});
