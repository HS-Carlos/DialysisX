import {Modal, Pressable, StyleSheet, Text, View} from 'react-native';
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
                            icon={<Text style={styles.iconLabel}>QR</Text>}
                            onPress={() => closeAndRun(onScanQrPress)}
                        >
                            Scan QR code
                        </SettingMenuButton>

                        <SettingMenuButton
                            icon={<Text style={styles.iconLabel}>PR</Text>}
                            onPress={() => closeAndRun(onProfilePress)}
                        >
                            Profile
                        </SettingMenuButton>

                        <SettingMenuButton
                            icon={<Text style={styles.iconLabel}>LB</Text>}
                            onPress={() => closeAndRun(onLeaderBoardPress)}
                        >
                            Leaderboard
                        </SettingMenuButton>

                        <SettingMenuButton
                            icon={<Text style={styles.iconLabel}>OUT</Text>}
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
    iconLabel: {
        minWidth: 28,
        color: '#2a5fd5',
        fontSize: 12,
        fontWeight: '800',
    },
});
