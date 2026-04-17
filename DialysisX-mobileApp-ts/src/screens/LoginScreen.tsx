import {Text, TextInput, StyleSheet, View} from "react-native";
import {useState} from "react";
import {useNavigation} from "@react-navigation/native";
import {NativeStackNavigationProp} from "@react-navigation/native-stack";
import {Background} from "../components/Background";
import {CustomLoginButton} from "../components/customButtons/CustomLoginButton";
import {login} from "../api/authApi";
import {NavigationParamList} from "../navigation/NavigationParamList";
import {memoryStore, secureAuthStore} from "../api/apiClient/apiClients";

type LoginNavigation = NativeStackNavigationProp<NavigationParamList, 'Login'>;

export function LoginScreen() {
    const navigation = useNavigation<LoginNavigation>();
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    async function handleLogin() {
        const trimmedUsername = username.trim();

        if (!trimmedUsername || !password) {
            setError('Username and password are required.');
            return;
        }

        setIsLoading(true);
        setError(null);

        const result = await login({
            username: trimmedUsername,
            password,
        });

        setIsLoading(false);

        if (!result.ok) {
            setError(result.error.message);
            return;
        }

        memoryStore.setAccessToken(result.value.accessToken);
        await secureAuthStore.setUsernameAsync(trimmedUsername);
        await secureAuthStore.setRefreshTokenAsync(result.value.refreshToken);

        navigation.navigate('Library', {
            username: trimmedUsername,
            accessToken: result.value.accessToken,
        });
    }

    return (
        <Background>
            <View style={styles.screen}>
                <Text style={styles.title}>Login</Text>

                <View style={styles.inputContainer}>
                    <TextInput
                        value={username}
                        onChangeText={setUsername}
                        placeholder="Username"
                        autoCapitalize="none"
                        autoCorrect={false}
                        style={styles.input}
                    />

                    <TextInput
                        value={password}
                        onChangeText={setPassword}
                        placeholder="Password"
                        secureTextEntry
                        autoCapitalize="none"
                        autoCorrect={false}
                        style={styles.input}
                    />

                    {error && <Text style={styles.errorText}>{error}</Text>}

                    <CustomLoginButton
                        title={isLoading ? 'Logging in...' : 'Login'}
                        disabled={isLoading}
                        onPress={handleLogin}
                    />
                </View>
            </View>
        </Background>
    )
}

const styles = StyleSheet.create({
    screen: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: '10%',
        paddingBottom: '30%',
    },
    title: {
        marginBottom: 32,
        color: '#000000',
        fontSize: 36,
        fontWeight: '800',
    },
    inputContainer: {
        width: '100%',
        gap: 20,
    },
    input: {
        height: 48,
        borderWidth: 1,
        borderColor: '#ffffff',
        borderRadius: 8,
        paddingHorizontal: 14,
        backgroundColor: '#ffffff',
        fontSize: 16,
        opacity: 0.75,
    },
    errorText: {
        color: '#b00020',
        fontSize: 14,
        fontWeight: '600',
        textAlign: 'center',
    },
});
