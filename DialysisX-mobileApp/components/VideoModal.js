import { View, Text, StyleSheet, Modal, Pressable } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';


function VideoModal({ isVisible, setIsVisible, video }) {
    if (video !== null) {
        return (
            <Modal
                visible={isVisible}
                transparent
                animationType="fade"
                onRequestClose={() => setIsVisible(false)} // Android back button
            >
                <View style={styles.backdrop}>
                    <View style={styles.modalCard}>
                        <Text style={styles.title}>{video.title}</Text>
                        <View style={styles.infoContainer}>
                            <Ionicons name="map-outline" size={24} color="white" />
                            <Text style={styles.infoText}>{video.length}km</Text>
                        </View>
                        <View style={styles.infoContainer}>
                            <Ionicons name="time-outline" size={24} color="white" />
                            <Text style={styles.infoText}>{video.duration}</Text>
                        </View>
                        <Pressable onPress={() => setIsVisible(false)} style={styles.button}>
                            <Text style={styles.buttonText}>Close</Text>
                        </Pressable>
                    </View>
                </View>
            </Modal>
        );
    }
    else {
        return (
            <Modal
                visible={isVisible}
                transparent
                animationType="fade"
                onRequestClose={() => setIsVisible(false)} // Android back button
            >
                <View style={styles.backdrop}>
                    <View style={styles.modalCard}>
                        <Text style={styles.title}>Not choosen</Text>
                        <Pressable onPress={() => setIsVisible(false)} style={styles.button}>
                            <Text style={styles.buttonText}>Close</Text>
                        </Pressable>
                    </View>
                </View>
            </Modal>
        )
    }
}

export default VideoModal;

const styles = StyleSheet.create({
    screen: { flex: 1, justifyContent: 'center', alignItems: 'center' },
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
    buttonText: { color: '#000000', fontWeight: '600' },
});