import { View, Text, StyleSheet, Pressable } from 'react-native';
import Entypo from '@expo/vector-icons/Entypo';

function HidePasswordButton({ onPress, hidden }) {

    return (
        <View style={styles.buttonOuterContainer}>
            <Pressable
                android_ripple={{ color: 'orange' }}
                style={({ pressed }) => pressed ? [styles.buttonInnerContainer, styles.pressed] : styles.buttonInnerContainer}
                onPress={onPress}
            >
                {hidden ? <Entypo name="eye" size={24} color="black" /> : <Entypo name="eye-with-line" size={24} color="black" />}
            </Pressable>
        </View>
    );
}

export default HidePasswordButton;

const styles = StyleSheet.create({
    buttonInnerContainer: {
        backgroundColor: 'transparent',
        paddingHorizontal: 16,
        paddingVertical: 8,
        elevation: 4,
    },
    buttonText: {
        color: 'black',
        textAlign: 'center',
    },
    buttonOuterContainer: {
        borderRadius: 28,
        margin: 4,
        overflow: 'hidden',
    },
    pressed: {
        opacity: 0.75,
    }
})