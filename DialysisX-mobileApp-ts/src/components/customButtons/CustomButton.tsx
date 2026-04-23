import {Pressable, StyleSheet, Text, View} from 'react-native';
import {CustomButtonProps} from '../ComponentsProps';

export function CustomButton({children, onPress, color = '#2a5fd5', textColor = '#000000', border = true}: CustomButtonProps) {
    return (
        <View style={styles.outerContainer}>
            <Pressable
                android_ripple={{color: '#1749aa'}}
                style={({pressed}) => [
                    styles.innerContainer,
                    {backgroundColor: color},
                    border ? styles.withBorder : styles.withoutBorder,
                    pressed && styles.pressed,
                ]}
                onPress={onPress}
            >
                <Text style={[styles.text, {color: textColor}]}>{children}</Text>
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
        borderRadius: 20,
        minWidth: 70,
        justifyContent: 'center',
    },
    withBorder: {
        borderWidth: 1,
    },
    withoutBorder: {
        borderWidth: 0,
    },
    text: {
        fontSize: 15,
        fontWeight: '500',
    },
    pressed: {
        opacity: 0.75,
    },
});
