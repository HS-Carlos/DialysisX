import { View, Text, Pressable, StyleSheet } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { NavigationParamList } from "../navigation/NavigationParamList";

type LibraryNavigation = NativeStackNavigationProp<NavigationParamList, 'Library'>;

export function LibraryScreen() {
    const navigation = useNavigation<LibraryNavigation>();

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Library Screen</Text>
            <Pressable style={styles.button} onPress={() => navigation.navigate('Camera')}>
                <Text style={styles.buttonText}>Scan QR Code</Text>
            </Pressable>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 16 },
    title: { fontSize: 24, fontWeight: '700' },
    button: { backgroundColor: '#000', paddingVertical: 12, paddingHorizontal: 24, borderRadius: 8 },
    buttonText: { color: '#fff', fontWeight: '600', fontSize: 16 },
});