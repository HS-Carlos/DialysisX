import {useEffect, useState} from 'react';
import {ActivityIndicator, StyleSheet, Text, View} from 'react-native';
import {NavigationContainer} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {Background} from '../components/Background';
import {bootstrapSessionUseCase} from '../useCases/auth/authUseCases';
import {NavigationParamList} from './NavigationParamList';
import {LoginScreen} from '../screens/LoginScreen';
import {LibraryScreen} from '../screens/LibraryScreen';
import {CameraScreen} from '../screens/CameraScreen';
import {ProfileScreen} from '../screens/ProfileScreen';
import {LeaderboardScreen} from '../screens/LeaderboardScreen';
import {GameControlScreen} from '../screens/GameControlScreen';
import {LobbyScreen} from '../screens/LobbyScreen';
import {SignUpScreen} from "../screens/signupScreen";

const Stack = createNativeStackNavigator<NavigationParamList>();

type NavigatorBootstrapState =
    | {status: 'loading'}
    | {status: 'unauthenticated'}
    | {status: 'authenticated'; username: string};

export function Navigator() {
    const [bootstrapState, setBootstrapState] = useState<NavigatorBootstrapState>({status: 'loading'});

    useEffect(() => {
        let isMounted = true;

        async function restoreSession(): Promise<void> {
            const result = await bootstrapSessionUseCase();

            if (!isMounted) {
                return;
            }

            if (result.isAuthenticated) {
                setBootstrapState({
                    status: 'authenticated',
                    username: result.username,
                });
                return;
            }

            setBootstrapState({status: 'unauthenticated'});
        }

        void restoreSession();

        return () => {
            isMounted = false;
        };
    }, []);

    if (bootstrapState.status === 'loading') {
        return (
            <Background>
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#2a5fd5" />
                    <Text style={styles.loadingText}>Restoring session...</Text>
                </View>
            </Background>
        );
    }

    return (
        <NavigationContainer>
            {bootstrapState.status === 'authenticated' ? (
                <Stack.Navigator initialRouteName="Library" screenOptions={{headerShown: false}}>
                    <Stack.Screen name="Library">
                        {(props) => (
                            <LibraryScreen
                                {...props}
                                onLogoutSuccess={() => setBootstrapState({status: 'unauthenticated'})}
                            />
                        )}
                    </Stack.Screen>
                    <Stack.Screen name="Camera" component={CameraScreen} />
                    <Stack.Screen name="Profile" component={ProfileScreen} />
                    <Stack.Screen name="Leaderboard" component={LeaderboardScreen} />
                    <Stack.Screen name="Lobby" component={LobbyScreen} />
                    <Stack.Screen name="GameControl" component={GameControlScreen} />
                </Stack.Navigator>
            ) : (
                <Stack.Navigator screenOptions={{headerShown: false}}>
                    <Stack.Screen name="Login">
                        {(props) => (
                            <LoginScreen
                                {...props}
                                onLoginSuccess={(username) => setBootstrapState({
                                    status: 'authenticated',
                                    username,
                                })}
                            />
                        )}
                    </Stack.Screen>
                    <Stack.Screen name="Signup" component={SignUpScreen}/>
                </Stack.Navigator>
            )}
        </NavigationContainer>
    );
}

const styles = StyleSheet.create({
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        gap: 16,
        paddingHorizontal: 24,
    },
    loadingText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#111111',
    },
});
