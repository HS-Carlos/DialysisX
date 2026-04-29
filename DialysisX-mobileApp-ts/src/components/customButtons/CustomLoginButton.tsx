import {Image, Pressable, StyleSheet, Text, View} from 'react-native';
import {CustomLoginButtonProps} from "../ComponentsProps";

export function CustomLoginButton({onPress, disabled = false, title = 'Login'}: CustomLoginButtonProps) {
    return (
        <View style={styles.buttonOuterContainer}>
            <Pressable
                android_ripple={{ color: '#1749aa' }}
                disabled={disabled}
                style={({ pressed }) => [
                    styles.buttonInnerContainer,
                    pressed && styles.pressed,
                    disabled && styles.disabled,
                ]}
                onPress={onPress}
            >
                {title === 'Login' ? (
                    <Text style={styles.buttonText}>Login</Text>
                ) : (
                    <Text style={styles.buttonText}>{title}</Text>
                )}
            </Pressable>
        </View>
    );
}

const styles = StyleSheet.create({
    buttonOuterContainer: {
        borderRadius: 28,
        margin: 4,
        overflow: 'hidden',
    },
    buttonInnerContainer: {
        backgroundColor: '#2a5fd5',
        width: 260,
        height: 64,
        paddingHorizontal: 12,
        paddingVertical: 10,
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 4,
    },
    buttonImage: {
        width: '100%',
        height: '100%',
    },
    buttonText: {
        color: '#ffffff',
        fontSize: 18,
        fontWeight: '700',
    },
    pressed: {
        opacity: 0.75,
    },
    disabled: {
        opacity: 0.55,
    }
});
