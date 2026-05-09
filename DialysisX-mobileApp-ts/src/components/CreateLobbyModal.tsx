import {useEffect, useState} from 'react';
import {FlatList, ImageBackground, Modal, Pressable, StyleSheet, Text, View} from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import {GameVideo} from '../models/GameVideo';
import {createLobbyUseCase, getLobbyVideosUseCase} from '../useCases/lobby/lobbyUseCases';

type CreateLobbyModalProps = {
    isVisible: boolean;
    setIsVisible: (isVisible: boolean) => void;
    onLobbyCreated: (lobbyId: number, title: string) => void;
};

function formatLength(length: number): string {
    if (!length || length <= 0) {
        return 'Unknown';
    }

    return `${Math.round(length)} sec`;
}

export function CreateLobbyModal({isVisible, setIsVisible, onLobbyCreated}: CreateLobbyModalProps) {
    const [videos, setVideos] = useState<GameVideo[]>([]);
    const [message, setMessage] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [creatingVideoId, setCreatingVideoId] = useState<number | null>(null);

    useEffect(() => {
        if (isVisible) {
            void loadVideos();
        }
    }, [isVisible]);

    async function loadVideos(): Promise<void> {
        setIsLoading(true);
        setMessage('Loading videos...');

        const result = await getLobbyVideosUseCase();

        setIsLoading(false);

        if (!result.ok) {
            setMessage(result.error.message);
            return;
        }

        setVideos(result.value);
        setMessage(result.value.length > 0 ? 'Choose video for lobby.' : 'No videos available.');
    }

    async function createLobbyHandler(video: GameVideo): Promise<void> {
        const videoId = video.id;
        setCreatingVideoId(videoId);
        setMessage('Creating lobby...');

        const result = await createLobbyUseCase(videoId);

        setCreatingVideoId(null);

        if (!result.ok) {
            setMessage(result.error.message);
            return;
        }

        setMessage(`Lobby created: #${result.value.id}`);
        setIsVisible(false);
        onLobbyCreated(result.value.id, video.title);
    }

    function renderVideo({item}: {item: GameVideo}) {
        return (
            <View style={styles.videoRow}>
                <ImageBackground
                    source={item.thumbnailUrl ? {uri: item.thumbnailUrl} : require('../../assets/images/login-bg.jpg')}
                    style={styles.thumbnail}
                    imageStyle={styles.thumbnailImage}
                    resizeMode="cover"
                />
                <View style={styles.videoInfo}>
                    <Text style={styles.videoTitle}>{item.title}</Text>
                    <View style={styles.infoRow}>
                        <Ionicons name="time-outline" size={18} color="white" />
                        <Text style={styles.videoMeta}>{formatLength(item.length)}</Text>
                    </View>
                    <View style={styles.infoRow}>
                        <Ionicons name="map-outline" size={18} color="white" />
                        <Text style={styles.videoMeta}>{item.distance} km</Text>
                    </View>
                </View>
                <Pressable
                    style={styles.createButton}
                    onPress={() => void createLobbyHandler(item)}
                    disabled={creatingVideoId !== null}
                >
                    <Text style={styles.createButtonText}>
                        {creatingVideoId === item.id ? '...' : 'Create'}
                    </Text>
                </Pressable>
            </View>
        );
    }

    return (
        <Modal
            visible={isVisible}
            transparent
            animationType="fade"
            onRequestClose={() => setIsVisible(false)}
        >
            <View style={styles.backdrop}>
                <View style={styles.modalCard}>
                    <Text style={styles.title}>Create lobby:</Text>
                    <Text style={styles.message}>{message}</Text>

                    <FlatList
                        data={videos}
                        keyExtractor={(item) => item.id.toString()}
                        renderItem={renderVideo}
                        contentContainerStyle={styles.listContent}
                        ListEmptyComponent={
                            <Text style={styles.emptyText}>{isLoading ? 'Loading...' : 'No videos.'}</Text>
                        }
                    />

                    <View style={styles.actions}>
                        <Pressable onPress={() => void loadVideos()} style={styles.button}>
                            <Text style={styles.buttonText}>Refresh</Text>
                        </Pressable>
                        <Pressable onPress={() => setIsVisible(false)} style={styles.button}>
                            <Text style={styles.buttonText}>Close</Text>
                        </Pressable>
                    </View>
                </View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    backdrop: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.45)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
    },
    modalCard: {
        width: '100%',
        maxWidth: 460,
        maxHeight: '82%',
        backgroundColor: '#000000',
        borderRadius: 14,
        padding: 16,
        opacity: 0.92,
    },
    title: {
        fontSize: 20,
        fontWeight: '700',
        marginBottom: 8,
        color: '#fff',
    },
    message: {
        color: '#fff',
        fontSize: 15,
        fontWeight: '500',
        marginBottom: 12,
    },
    listContent: {
        gap: 12,
        paddingBottom: 12,
    },
    videoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        borderWidth: 1,
        borderColor: '#333',
        borderRadius: 12,
        padding: 8,
    },
    thumbnail: {
        width: 72,
        height: 72,
        backgroundColor: '#111',
    },
    thumbnailImage: {
        borderRadius: 8,
    },
    videoInfo: {
        flex: 1,
        gap: 3,
    },
    videoTitle: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '700',
    },
    infoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    videoMeta: {
        color: '#fff',
        fontSize: 13,
        fontWeight: '500',
    },
    createButton: {
        backgroundColor: '#2a5fd5',
        paddingHorizontal: 12,
        paddingVertical: 9,
        borderRadius: 10,
    },
    createButtonText: {
        color: '#fff',
        fontWeight: '700',
    },
    emptyText: {
        color: '#fff',
        textAlign: 'center',
        paddingVertical: 20,
    },
    actions: {
        flexDirection: 'row',
        gap: 12,
        marginTop: 12,
    },
    button: {
        backgroundColor: '#ffffff',
        paddingHorizontal: 14,
        paddingVertical: 10,
        borderRadius: 10,
    },
    buttonText: {
        color: '#000000',
        fontWeight: '600',
    },
});
