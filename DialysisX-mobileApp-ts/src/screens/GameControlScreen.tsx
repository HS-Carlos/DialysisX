import {useEffect, useRef, useState} from 'react';
import {SafeAreaView, StyleSheet, Text, View} from 'react-native';
import * as signalR from '@microsoft/signalr';
import {Background} from '../components/Background';
import {CustomButton} from '../components/customButtons/CustomButton';
import {GameControlScreenProps} from './screenTypes';
import {getStoredUsernameUseCase} from '../useCases/auth/authUseCases';
import {apiConfig} from '../config/apiConfig';
import {memoryStore} from '../api/apiClient/apiClients';

function getUserIdFromToken(token: string): string {
    if (!token) return '';
    try {
        const payload = token.split('.')[1];
        if (!payload) return '';
        const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
        const pad = base64.length % 4 === 0 ? '' : '='.repeat(4 - (base64.length % 4));
        return JSON.parse(atob(base64 + pad)).sub ?? '';
    } catch {
        return '';
    }
}

type SpeedValues = {
    speed: number;
    cadence: number;
};

export function GameControlScreen({navigation, route}: GameControlScreenProps) {
    const params = route.params;
    const sessionId = params?.sessionId ?? '';
    const gameId = params?.gameId ?? 0;
    const routeTitle = params?.routeTitle ?? 'Game';

    const [username, setUsername] = useState('Patient');
    const [values, setValues] = useState<SpeedValues>({speed: 20, cadence: 20});
    const [message, setMessage] = useState<string | null>(null);
    const latestValues = useRef<SpeedValues>({speed: 20, cadence: 20});
    const hubConnection = useRef<signalR.HubConnection | null>(null);

    useEffect(() => {
        let isMounted = true;

        async function loadUsername(): Promise<void> {
            const storedUsername = await getStoredUsernameUseCase();
            if (isMounted && storedUsername) {
                setUsername(storedUsername);
            }
        }

        void loadUsername();

        return () => {
            isMounted = false;
        };
    }, []);

    // Random speed generator for testing
    useEffect(() => {
        const speedInterval = setInterval(() => {
            const nextValue = Number((Math.random() * 40).toFixed(1));
            const nextValues = {speed: nextValue, cadence: nextValue};
            latestValues.current = nextValues;
            setValues(nextValues);
        }, 1000);

        return () => clearInterval(speedInterval);
    }, []);

    useEffect(() => {
        if (!gameId || !sessionId) return;

        const token = memoryStore.getAccessToken() ?? '';
        const userId = getUserIdFromToken(token); // Get the GUID
        let shouldStopConnection = false;

        const connection = new signalR.HubConnectionBuilder()
            .withUrl(`${apiConfig.gameApiBaseUrl}/gamehub`, {
                accessTokenFactory: () => token,
                transport: signalR.HttpTransportType.WebSockets,
                skipNegotiation: true,
            })
            .withAutomaticReconnect()
            .build();

        hubConnection.current = connection;

        async function startConnection(): Promise<void> {
            try {
                await connection.start();

                if (shouldStopConnection) {
                    await connection.stop();
                    return;
                }

                setMessage('Connected');
                
                await connection.invoke('JoinGame', gameId, userId, username, 'mobile');
            } catch (err) {
                if (shouldStopConnection) {
                    return;
                }

                const error = err instanceof Error ? err.message : 'Unknown SignalR error';
                setMessage(`Connection error: ${error}`);
            }
        }

        connection.onreconnected(() => setMessage('Reconnected'));
        connection.onreconnecting(() => setMessage('Reconnecting...'));
        connection.onclose(() => setMessage('Disconnected'));

        void startConnection();

        return () => {
            shouldStopConnection = true;
            hubConnection.current = null;

            if (connection.state !== signalR.HubConnectionState.Disconnected) {
                void connection.stop().catch(() => undefined);
            }
        };
    }, [gameId, sessionId, username]);

    // Send Speed Data Interval
    useEffect(() => {
        if (!gameId || !hubConnection.current) return;

        const token = memoryStore.getAccessToken() ?? '';
        const userId = getUserIdFromToken(token); // <-- GET THE GUID

        const sendInterval = setInterval(() => {
            const conn = hubConnection.current;
            if (conn?.state === signalR.HubConnectionState.Connected) {
                
                // Send RAW speed directly so the web app can display it as km/h
                const rawSpeed = latestValues.current.speed;
                
                conn.invoke('UpdatePlaybackSpeed', gameId, userId, rawSpeed, 'mobile').catch((err: Error) => {
                    setMessage(`Send error: ${err.message}`);
                });
            }
        }, 1500);

        return () => clearInterval(sendInterval);
    }, [gameId, username]);

    async function handleBack(): Promise<void> {
        const connection = hubConnection.current;
        hubConnection.current = null;

        if (connection && connection.state !== signalR.HubConnectionState.Disconnected) {
            await connection.stop().catch(() => undefined);
        }

        navigation.navigate('Library');
    }

    return (
        <Background>
            <SafeAreaView style={styles.safeArea}>
                <View style={styles.backgroundContainer}>
                    <View style={styles.top}>
                        <Text style={styles.title}>{routeTitle}</Text>
                    </View>

                    <View style={styles.speedContainer}>
                        <Text style={styles.speedValue}>{values.speed.toFixed(1)}</Text>
                        <Text style={styles.speedUnit}>km/h</Text>
                    </View>

                    <Text style={styles.cadenceText}>Cadence: {values.cadence.toFixed(1)}</Text>
                    {message ? <Text style={styles.statusText}>{message}</Text> : null}

                    <View style={styles.buttonContainer}>
                        <CustomButton border={false} onPress={() => void handleBack()} color="transparent">Back</CustomButton>
                    </View>
                </View>
            </SafeAreaView>
        </Background>
    );
}

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
    },
    backgroundContainer: {
        marginHorizontal: 30,
        marginVertical: 100,
        backgroundColor: '#fff',
        flex: 1,
        borderRadius: 20,
        opacity: 0.75,
        overflow: 'hidden',
        paddingHorizontal: 20,
        paddingVertical: 30,
        flexDirection: 'column',
        justifyContent: 'space-between',
    },
    top: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    title: {
        fontSize: 34,
        fontWeight: 'bold',
        flex: 1,
    },
    speedContainer: {
        width: 190,
        height: 190,
        borderRadius: 95,
        borderWidth: 4,
        borderColor: '#2a5fd5',
        alignSelf: 'center',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#fff',
    },
    speedValue: {
        fontSize: 46,
        fontWeight: '800',
    },
    speedUnit: {
        fontSize: 20,
        fontWeight: '500',
    },
    cadenceText: {
        fontSize: 24,
        fontWeight: '600',
        textAlign: 'center',
    },
    statusText: {
        color: '#111111',
        fontSize: 16,
        fontWeight: '600',
        textAlign: 'center',
    },
    buttonContainer: {
        flexDirection: 'row',
        gap: 15,
        justifyContent: 'flex-end',
    },
});