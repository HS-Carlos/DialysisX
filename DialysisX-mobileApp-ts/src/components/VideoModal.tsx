import {Modal, Pressable, StyleSheet, Text, View} from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import {GameVideo} from '../models/GameVideo';
import {LobbyGame} from '../models/LobbyGame';

type VideoModalProps = {
    isVisible: boolean;
    setIsVisible: (isVisible: boolean) => void;
    lobby: LobbyGame | null;
    video: GameVideo | null;
    onJoinPress: () => void;
    isJoining?: boolean;
    error?: string | null;
};

function formatDuration(seconds: number): string {
    if (!seconds || seconds <= 0) {
        return 'Unknown';
    }

    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.round(seconds % 60);

    if (minutes <= 0) {
        return `${remainingSeconds} sec`;
    }

    return `${minutes} min ${remainingSeconds} sec`;
}

function getLobbyStateText(lobby: LobbyGame): string {
    if (lobby.state === 0 || lobby.state === 'waiting') return 'Waiting';
    if (lobby.state === 1 || lobby.state === 'started') return 'Started';
    return 'Finished';
}

export function VideoModal({isVisible, setIsVisible, lobby, video, onJoinPress, isJoining = false, error = null}: VideoModalProps) {
    if (lobby === null) {
        return (
            <Modal
                visible={isVisible}
                transparent
                animationType="fade"
                onRequestClose={() => setIsVisible(false)}
            >
                <View style={styles.backdrop}>
                    <View style={styles.modalCard}>
                        <Text style={styles.title}>Not chosen</Text>
                        <Pressable onPress={() => setIsVisible(false)} style={styles.button}>
                            <Text style={styles.buttonText}>Close</Text>
                        </Pressable>
                    </View>
                </View>
            </Modal>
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
                    <Text style={styles.title}>{video?.routeName ?? `Lobby #${lobby.id}`}</Text>
                    <View style={styles.infoContainer}>
                        <Ionicons name="map-outline" size={24} color="white" />
                        <Text style={styles.infoText}>{video ? video.city : 'Route data missing'}</Text>
                    </View>
                    <View style={styles.infoContainer}>
                        <Ionicons name="time-outline" size={24} color="white" />
                        <Text style={styles.infoText}>{video ? formatDuration(video.duration) : 'Unknown'}</Text>
                    </View>
                    <View style={styles.infoContainer}>
                        <Ionicons name="people-outline" size={24} color="white" />
                        <Text style={styles.infoText}>
                            {lobby.userIds ? Object.keys(lobby.userIds).length : 0}/4 players
                        </Text>
                    </View>
                    <View style={styles.infoContainer}>
                        <Ionicons name="flag-outline" size={24} color="white" />
                        <Text style={styles.infoText}>{getLobbyStateText(lobby)}</Text>
                    </View>
                    {error ? <Text style={styles.errorText}>{error}</Text> : null}
                    <View style={styles.actionRow}>
                        <Pressable
                            onPress={onJoinPress}
                            // Disable if full:
                            disabled={isJoining || (lobby.userIds ? Object.keys(lobby.userIds).length >= 4 : false)}
                            style={[
                                styles.button, 
                                styles.joinButton, 
                                (isJoining || (lobby.userIds && Object.keys(lobby.userIds).length >= 4)) && styles.disabledButton
                           ]}
                        >
                            <Text style={[styles.buttonText, styles.joinText]}>{isJoining ? 'Joining...' : 'Join'}</Text>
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
        maxWidth: 360,
        backgroundColor: '#000000',
        borderRadius: 14,
        padding: 16,
        opacity: 0.9,
    },
    title: {
        fontSize: 20,
        fontWeight: '700',
        marginBottom: 12,
        color: '#fff',
    },
    infoText: {
        color: 'white',
        fontSize: 20,
        fontWeight: '500',
    },
    infoContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
        marginVertical: 5,
    },
    button: {
        backgroundColor: '#ffffff',
        paddingHorizontal: 14,
        paddingVertical: 10,
        borderRadius: 10,
        alignSelf: 'flex-start',
        marginTop: 12,
    },
    joinButton: {
        backgroundColor: '#2a5fd5',
    },
    disabledButton: {
        opacity: 0.55,
    },
    buttonText: {
        color: '#000000',
        fontWeight: '600',
    },
    joinText: {
        color: '#ffffff',
    },
    actionRow: {
        flexDirection: 'row',
        gap: 12,
    },
    errorText: {
        color: '#fca5a5',
        fontSize: 14,
        marginTop: 10,
    },
});
