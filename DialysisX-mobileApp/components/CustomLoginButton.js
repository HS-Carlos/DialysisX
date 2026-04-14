import { View, StyleSheet, Pressable, Image } from 'react-native';

function CustomLoginButton({ onPress }) {

    return (
        <View style={styles.buttonOuterContainer}>
            <Pressable
                android_ripple={{ color: 'blue' }}
                style={({ pressed }) => pressed ? [styles.buttonInnerContainer, styles.pressed] : styles.buttonInnerContainer}
                onPress={onPress}
            >
                <Image
                    source={require('../assets/images/mitid.png')}
                    style={styles.buttonImage}
                    resizeMode="contain"
                />
            </Pressable>
        </View>
    );
}

export default CustomLoginButton;

const styles = StyleSheet.create({
    buttonInnerContainer: {
        backgroundColor: '#2a5fd5',
        width: 260,
        height: 64,
        paddingHorizontal: 12,
        paddingVertical: 10,
        elevation: 4,
        justifyContent: 'center',
        alignItems: 'center',
    },
    buttonImage: {
        width: '100%',
        height: '100%',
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
