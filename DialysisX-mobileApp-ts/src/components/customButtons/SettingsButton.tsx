import {Pressable, StyleSheet, View} from 'react-native';
import {Ionicons} from '@expo/vector-icons';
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
                <Ionicons name="settings-outline" size={24} color="#fff" />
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
    pressed: {
        opacity: 0.75,
    },
});
