import {Pressable, StyleSheet, Text, View} from 'react-native';
import {SettingMenuButtonProps} from '../ComponentsProps';

export function SettingMenuButton({children, icon, onPress}: SettingMenuButtonProps) {
    return (
        <View style={styles.outerContainer}>
            <Pressable
                android_ripple={{color: '#d9e5ff'}}
                style={({pressed}) => [
                    styles.innerContainer,
                    pressed && styles.pressed,
                ]}
                onPress={onPress}
            >
                {icon}
                <Text style={styles.text}>{children}</Text>
            </Pressable>
        </View>
    );
}

const styles = StyleSheet.create({
    outerContainer: {
        overflow: 'hidden',
    },
    innerContainer: {
        flexDirection: 'row',
        gap: 7,
        alignItems: 'center',
        padding: 10,
        borderWidth: 1,
        borderColor: '#d0d7e2',
        borderRadius: 20,
    },
    text: {
        fontSize: 15,
        fontWeight: '500',
        color: '#111111',
    },
    pressed: {
        opacity: 0.75,
    },
});
