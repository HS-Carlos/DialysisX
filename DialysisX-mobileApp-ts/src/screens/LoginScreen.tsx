import {StyleSheet, Text, TextInput, View} from "react-native";
import {useState} from "react";
import {Background} from "../components/Background";
import {CustomLoginButton} from "../components/customButtons/CustomLoginButton";
import {LoginScreenProps} from './screenTypes';
import {CustomSignupButton} from "../components/customButtons/CustomSignupButton";
import {loginUseCase} from '../useCases/auth/authUseCases';

export function LoginScreen({onLoginSuccess, navigation}: LoginScreenProps) {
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

        const result = await loginUseCase({
            username: trimmedUsername,
            password,
        });

        setIsLoading(false);

        if (!result.ok) {
            setError(result.error.message);
            return;
        }

        onLoginSuccess(trimmedUsername);
    }

    function handleSignup() {
        navigation.navigate('Signup');
    }

    return (
        <Background>
            <View style={styles.container}>
                <Text style={styles.title}>DialysisX</Text>
                <View style={styles.innerContainer}>
                    <Text style={styles.loginLabel}>Login with your credentials:</Text>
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
                    <CustomSignupButton onPress={handleSignup} text={'Sign up'}/>

                    {isLoading ? <Text style={styles.loadingText}>Logging in...</Text> : null}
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
