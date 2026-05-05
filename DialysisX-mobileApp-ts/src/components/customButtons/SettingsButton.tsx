import {Pressable, StyleSheet, Text, View} from 'react-native';
import {SettingsButtonProps} from '../ComponentsProps';

export function SettingsButton({onPress}: SettingsButtonProps) {
    return (
        <View style={styles.buttonOuterContainer}>
            <Pressable
                android_ripple={{color: '#1749aa'}}
                style={({pressed}) => [
                    styles.buttonInnerContainer,
                    pressed && styles.pressed,
                ]}
                onPress={onPress}
            >
                <Text style={styles.buttonLabel}>SET</Text>
            </Pressable>
        </View>
    );
}

const styles = StyleSheet.create({
    buttonInnerContainer: {
        backgroundColor: '#2a5fd5',
        width: 64,
        height: 64,
        paddingHorizontal: 8,
        paddingVertical: 8,
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 4,
        shadowColor: '#000000',
        shadowOffset: {width: 0, height: 2},
        shadowOpacity: 0.2,
        shadowRadius: 4,
    },
    buttonOuterContainer: {
        borderRadius: 100,
        margin: 4,
        overflow: 'hidden',
    },
    buttonLabel: {
        color: '#ffffff',
        fontSize: 14,
        fontWeight: '800',
        letterSpacing: 1,
    },
    pressed: {
        opacity: 0.75,
    },
});
