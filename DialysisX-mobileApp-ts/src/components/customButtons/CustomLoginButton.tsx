import {StyleSheet, Pressable, Text, View} from 'react-native';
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
                <Text style={styles.buttonText}>{title}</Text>
            </Pressable>
        </View>
    );
}

const styles = StyleSheet.create({
    buttonOuterContainer: {
        width: '80%',
        alignSelf: 'center',
        borderRadius: 18,
        marginVertical: 12,
        overflow: 'hidden',
        backgroundColor: '#2a5fd5',
        elevation: 4,
        shadowColor: '#000000',
        shadowOffset: {width: 0, height: 4},
        shadowOpacity: 0.25,
        shadowRadius: 6,
    },
    buttonInnerContainer: {
        minHeight: 52,
        paddingHorizontal: 24,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#2a5fd5',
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
