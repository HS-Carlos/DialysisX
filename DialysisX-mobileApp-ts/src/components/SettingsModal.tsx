import {Modal, Pressable, StyleSheet, Text, View} from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import Ionicons from '@expo/vector-icons/Ionicons';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import {SettingMenuButton} from './customButtons/SettingMenuButton';

type SettingsModalProps = {
    isVisible: boolean;
    setIsVisible: (isVisible: boolean) => void;
    onProfilePress: () => void;
    onLeaderBoardPress: () => void;
    onScanQrPress: () => void;
    onLogoutPress: () => void;
};

export function SettingsModal({
    isVisible,
    setIsVisible,
    onProfilePress,
    onLeaderBoardPress,
    onScanQrPress,
    onLogoutPress,
}: SettingsModalProps) {
    function closeAndRun(action: () => void): void {
        setIsVisible(false);
        action();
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
                    <Text style={styles.title}>Settings:</Text>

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
                            Live results
                        </SettingMenuButton>

                        <SettingMenuButton
                            icon={<MaterialIcons name="logout" size={24} color="black" />}
                            onPress={() => closeAndRun(onLogoutPress)}
                        >
                            Log out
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
        backgroundColor: '#ffffff',
        borderRadius: 14,
        padding: 16,
    },
    title: {
        fontSize: 20,
        fontWeight: '700',
        marginBottom: 12,
    },
    buttonContainer: {
        gap: 10,
    },
    button: {
        backgroundColor: '#2a5fd5',
        paddingHorizontal: 14,
        paddingVertical: 10,
        borderRadius: 10,
        alignSelf: 'flex-start',
        marginTop: 20,
    },
    buttonText: {
        color: '#ffffff',
        fontWeight: '600',
    },
});
