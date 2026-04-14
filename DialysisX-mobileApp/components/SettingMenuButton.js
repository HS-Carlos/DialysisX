import { View, Text, StyleSheet, Pressable } from 'react-native';

function SettingMenuButton({ children, icon, onPress }) {
    return (
        <View style={styles.outerContainer}>
            <Pressable
                android_ripple={{ color: 'blue' }}
                style={({ pressed }) => pressed ? [styles.innerContainer, styles.pressed] : styles.innerContainer}
                onPress={onPress}
            >
                {icon}
                <Text style={styles.text}>{children}</Text>
            </Pressable>
        </View>
    );
}

export default SettingMenuButton;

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
        borderRadius: 20,
    },
    text: {
      fontSize: 15,
        fontWeight: '500',
    },
    pressed: {
      opacity: 0.75,
    },
})
