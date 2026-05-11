import {Pressable, Text, StyleSheet} from "react-native";
import {CustomSignupButtonProps} from "../ComponentsProps";

export function CustomSignupButton({onPress, text}: CustomSignupButtonProps) {
    return (
        <Pressable onPress={onPress} style={({pressed}) => pressed ? [styles.container, styles.pressed] : styles.container} >
            <Text style={styles.text}>{text}</Text>
        </Pressable>
    );
}

const styles = StyleSheet.create({
    container: {
        borderBottomWidth: 1,
        paddingBottom: 5,
        paddingHorizontal: 5,
    },
    text: {
        fontSize: 16,
    },
    pressed: {
        opacity: 0.55,
    }
})