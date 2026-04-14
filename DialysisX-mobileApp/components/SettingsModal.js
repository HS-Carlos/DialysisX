import { View, Text, StyleSheet, Modal, Pressable } from 'react-native';
import SettingMenuButton from "./SettingMenuButton";
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import Ionicons from '@expo/vector-icons/Ionicons';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';

function SettingsModal({ isVisible, setIsVisible, onProfilePress, onLeaderBoardPress, onScanQrPress }) {
    function closeAndRun(action) {
        setIsVisible(false);
        if (action) action();
    }

    return (
        <Modal
            visible={isVisible}
            transparent
            animationType="fade"
            onRequestClose={() => setIsVisible(false)} // Android back button
        >
            <View style={styles.backdrop}>
                <View style={styles.modalCard}>
                    <Text style={styles.title}>Settings:</Text>
                    {/*insert setting*/}
                    <View style={styles.buttonContainer}>
                        <SettingMenuButton
                            icon={<MaterialCommunityIcons name="qrcode-scan" size={24} color="black" />}
                            onPress={() => closeAndRun(onScanQrPress)}
                        >
                            Scan QR code
                        </SettingMenuButton>
                        <SettingMenuButton
                            icon={<Ionicons name="person-circle-outline" size={24} color="black" />}
                            onPress={() => closeAndRun(onProfilePress)}
                        >
                            Profile
                        </SettingMenuButton>
                        <SettingMenuButton
                            icon={<MaterialIcons name="leaderboard" size={24} color="black" />}
                            onPress={() => closeAndRun(onLeaderBoardPress)}
                        >
                            Leaderboard
                        </SettingMenuButton>
                    </View>
                    <Pressable onPress={() => setIsVisible(false)} style={styles.button}>
                        <Text style={styles.buttonText}>Close</Text>
                    </Pressable>
                </View>
            </View>
        </Modal>
    );
}

export default SettingsModal;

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
        backgroundColor: '#fff',
        borderRadius: 14,
        padding: 16,
    },
    title: {
        fontSize: 20,
        fontWeight: '700',
        marginBottom: 12,
    },
    buttonContainer: {
        flexDirection: 'column',
        gap: 10,
        paddingRight: 100,
    },
    button: {
        backgroundColor: '#2a5fd5',
        paddingHorizontal: 14,
        paddingVertical: 10,
        borderRadius: 10,
        alignSelf: 'flex-start',
        marginTop: 20,
    },
    buttonText: { color: '#fff', fontWeight: '600' },
});
