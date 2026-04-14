import { View, StyleSheet, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

function SettingsButton({ onPress }) {
    return (
        <View style={styles.buttonOuterContainer}>
            <Pressable
                android_ripple={{ color: 'blue' }}
                style={({ pressed }) => pressed ? [styles.buttonInnerContainer, styles.pressed] : styles.buttonInnerContainer}
                onPress={onPress}
            >
                <Ionicons name="settings-outline" size={24} color="#fff" />
            </Pressable>
        </View>
    );
}

export default SettingsButton;

const styles = StyleSheet.create({
    buttonInnerContainer: {
        backgroundColor: '#2a5fd5',
        width: 64,
        height: 64,
        paddingHorizontal: 8,
        paddingVertical: 8,
        elevation: 4,
        justifyContent: 'center',
        alignItems: 'center',
    },
    buttonOuterContainer: {
        borderRadius: 100,
        margin: 4,
        overflow: 'hidden',
    },
    pressed: {
        opacity: 0.75,
    }
})
