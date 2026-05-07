import {StyleSheet, Text, TextInput, View} from "react-native";
import {useState} from "react";
import {useNavigation} from "@react-navigation/native";
import {NativeStackNavigationProp} from "@react-navigation/native-stack";
import {Background} from "../components/Background";
import {CustomLoginButton} from "../components/customButtons/CustomLoginButton";
import {CustomButton} from "../components/customButtons/CustomButton";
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

        navigation.replace('Library', {
            username: trimmedUsername,
        });
    }

    return (
        <Background>
            <View style={styles.container}>
                <Text style={styles.title}>DialysisX</Text>
                <View style={styles.innerContainer}>
                    <Text style={styles.loginLabel}>Login with MitID:</Text>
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

                    <CustomLoginButton disabled={isLoading} title="Login" onPress={handleLogin} />

                    {isLoading ? <Text style={styles.loadingText}>Logging in...</Text> : null}

                    {__DEV__ && (
                        <CustomButton textColor="#fff" onPress={() => navigation.replace('Library', {username: 'Demo'})}>Demo</CustomButton>
                    )}
                </View>
            </View>
        </Background>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        alignItems: 'center',
        marginTop: 100,
        flexDirection: 'column',
        gap: 35,
    },
    title: {
        fontSize: 40,
        fontWeight: 'bold',
    },
    innerContainer: {
        alignItems: 'center',
        flexDirection: 'column',
        gap: 10,
        width: '82%',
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
        width: '100%',
    },
    loginLabel: {
        fontSize: 20,
        fontWeight: '600',
    },
    errorText: {
        color: '#b00020',
        fontSize: 14,
        fontWeight: '600',
        textAlign: 'center',
    },
    loadingText: {
        fontSize: 14,
        fontWeight: '600',
    },
});
