import {Modal, Pressable, StyleSheet, Text, View} from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import {VideoRoute} from '../models/VideoRoute';

type VideoModalProps = {
    isVisible: boolean;
    setIsVisible: (isVisible: boolean) => void;
    route: VideoRoute | null;
    onJoinPress: () => void;
    isJoining?: boolean;
    error?: string | null;
};

function formatDuration(duration: number): string {
    if (!duration || duration <= 0) {
        return 'Unknown';
    }

    const hours = Math.floor(duration / 60);
    const minutes = duration % 60;

    if (hours <= 0) {
        return `${minutes} min`;
    }

    return `${hours}h ${minutes}m`;
}

export function VideoModal({isVisible, setIsVisible, route, onJoinPress, isJoining = false, error = null}: VideoModalProps) {
    if (route === null) {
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
                    <Text style={styles.title}>{route.routeName || route.city || 'Route'}</Text>
                    <View style={styles.infoContainer}>
                        <Ionicons name="map-outline" size={24} color="white" />
                        <Text style={styles.infoText}>00km</Text>
                    </View>
                    <View style={styles.infoContainer}>
                        <Ionicons name="time-outline" size={24} color="white" />
                        <Text style={styles.infoText}>{formatDuration(route.duration)}</Text>
                    </View>
                    {error ? <Text style={styles.errorText}>{error}</Text> : null}
                    <View style={styles.actionRow}>
                        <Pressable onPress={onJoinPress} style={[styles.button, styles.joinButton]}>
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
