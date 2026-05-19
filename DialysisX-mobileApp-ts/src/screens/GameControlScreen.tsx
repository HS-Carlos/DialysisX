import {useEffect, useRef, useState} from 'react';
import {SafeAreaView, StyleSheet, Text, View} from 'react-native';
import AntDesign from '@expo/vector-icons/AntDesign';
import * as signalR from '@microsoft/signalr';
import {Background} from '../components/Background';
import {CustomButton} from '../components/customButtons/CustomButton';
import {GameControlScreenProps} from './screenTypes';
import {getStoredUsernameUseCase} from '../useCases/auth/authUseCases';
import {apiConfig} from '../config/apiConfig';
import {memoryStore} from '../api/apiClient/apiClients';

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

    useEffect(() => {
        const speedInterval = setInterval(() => {
            const nextValue = Math.max(0, Number((8 + Math.random() * 32).toFixed(1)));
            const nextValues = {speed: nextValue, cadence: nextValue};
            latestValues.current = nextValues;
            setValues(nextValues);
        }, 1000);

        return () => clearInterval(speedInterval);
    }, []);

    useEffect(() => {
        if (!gameId || !sessionId) return;

        const token = memoryStore.getAccessToken() ?? '';

        const connection = new signalR.HubConnectionBuilder()
            .withUrl(`${apiConfig.gameApiBaseUrl}/gamehub`, {
                accessTokenFactory: () => token,
            })
            .withAutomaticReconnect()
            .build();

        hubConnection.current = connection;

        connection
            .start()
            .then(() => {
                setMessage('Connected');
                return connection.invoke('JoinGame', gameId, username, username, 'mobile');
            })
            .catch((err: Error) => setMessage(`Connection error: ${err.message}`));

        connection.onreconnected(() => setMessage('Reconnected'));
        connection.onreconnecting(() => setMessage('Reconnecting...'));
        connection.onclose(() => setMessage('Disconnected'));

        return () => {
            void connection.stop();
        };
    }, [gameId, sessionId, username]);

    useEffect(() => {
        if (!gameId || !hubConnection.current) return;

        const sendInterval = setInterval(() => {
            const conn = hubConnection.current;
            if (conn?.state === signalR.HubConnectionState.Connected) {
                const speed = latestValues.current.speed;
                const timestamp = new Date().toISOString();
                conn.invoke('UpdatePlaybackSpeed', gameId, username, speed, 'mobile').catch((err: Error) => {
                    setMessage(`Send error: ${err.message}`);
                });
            }
        }, 1500);

        return () => clearInterval(sendInterval);
    }, [gameId, username]);

    function sendNow(): void {
        const conn = hubConnection.current;
        if (!conn || conn.state !== signalR.HubConnectionState.Connected) {
            setMessage('Not connected to game hub.');
            return;
        }
        const speed = latestValues.current.speed;
        conn.invoke('UpdatePlaybackSpeed', gameId, username, speed, 'mobile').catch((err: Error) => {
            setMessage(`Send error: ${err.message}`);
        });
    }

    return (
        <Background>
            <SafeAreaView style={styles.safeArea}>
                <View style={styles.backgroundContainer}>
                    <View style={styles.top}>
                        <Text style={styles.title}>{routeTitle}</Text>
                        <CustomButton border={false} onPress={() => navigation.goBack()} color="transparent">
                            <AntDesign name="rollback" size={24} color="black" />
                        </CustomButton>
                    </View>

                    <View style={styles.speedContainer}>
                        <Text style={styles.speedValue}>{values.speed.toFixed(1)}</Text>
                        <Text style={styles.speedUnit}>km/h</Text>
                    </View>

                    <Text style={styles.cadenceText}>Cadence: {values.cadence.toFixed(1)}</Text>
                    {message ? <Text style={styles.statusText}>{message}</Text> : null}

                    <View style={styles.buttonContainer}>
                        <CustomButton textColor="#fff" onPress={sendNow}>Send now</CustomButton>
                        <CustomButton textColor="#fff" onPress={() => navigation.navigate('LiveResults', {sessionId})}>Leaderboard</CustomButton>
                        <CustomButton border={false} onPress={() => navigation.goBack()} color="transparent">Back</CustomButton>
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
