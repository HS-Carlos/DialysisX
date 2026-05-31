import {SafeAreaView, StyleSheet, Text, View} from 'react-native';
import {Background} from '../components/Background';
import {CustomButton} from '../components/customButtons/CustomButton';
import { useState, useRef, useCallback } from "react";
import { useFocusEffect } from '@react-navigation/native';
import {LobbyGame} from "../models/LobbyGame";
import {LobbyScreenProps} from './screenTypes';
import {getLobbyByIdUseCase, startLobbyUseCase, leaveLobbyUseCase} from '../useCases/lobby/lobbyUseCases';
import {memoryStore} from '../api/apiClient/apiClients';

function getUserIdFromToken(): string {
    const token = memoryStore.getAccessToken();
    if (!token) return '';
    try {
        const tokenPayload = token.split('.')[1];
        if (!tokenPayload) return '';
        const base64 = tokenPayload.replace(/-/g, '+').replace(/_/g, '/');
        const pad = base64.length % 4 === 0 ? '' : '='.repeat(4 - (base64.length % 4));
        const payload = JSON.parse(atob(base64 + pad));
        return payload.sub ?? '';
    } catch {
        return '';
    }
}

export function LobbyScreen({navigation, route}: LobbyScreenProps) {
    const params = route.params;

    const [lobby, setLobby] = useState<LobbyGame | null>(null);
    const [isStarting, setIsStarting] = useState(false);
    const [message, setMessage] = useState<string | null>(null);
    const [hostMessage, setHostMessage] = useState<string | null>(null);
    const currentUserId = getUserIdFromToken();
    const previousOwnerId = useRef<string | null>(null);

    const isHost = lobby ? lobby.ownerUserId === currentUserId : params.mode === 'created';

    useFocusEffect(
        useCallback(() => {
            if (!params.lobbyId) return;

            let intervalId: ReturnType<typeof setInterval>;
            let isFocused = true;

            async function fetchLobby(): Promise<void> {
                if (!isFocused) return;
                
                const result = await getLobbyByIdUseCase(params.lobbyId!);

                if (!result.ok) {
                    // Lobby was deleted or we left. Stop polling.
                    clearInterval(intervalId);
                    return;
                }

                setLobby(result.value);
                
                // Track host reassignment
                if (previousOwnerId.current && previousOwnerId.current !== result.value.ownerUserId) {
                    if (result.value.ownerUserId === currentUserId) {
                        setHostMessage("The host left. You are now the lobby owner!");
                        setTimeout(() => setHostMessage(null), 6000); 
                    }
                }
                previousOwnerId.current = result.value.ownerUserId;

                if ((result.value.state === 1 || result.value.state === 'started') && result.value.ownerUserId !== currentUserId) {
                    navigation.navigate('GameControl', {
                        sessionId: String(result.value.id),
                        routeTitle: params.title,
                        gameId: result.value.id,
                    });
                }
            }

            void fetchLobby();

            intervalId = setInterval(() => {
                void fetchLobby();
            }, 2000);

            // Cleanup runs the moment the screen goes out of focus!
            return () => {
                isFocused = false;
                clearInterval(intervalId);
            };
        }, [params.lobbyId, currentUserId, params.title])
    );

    async function startGame(): Promise<void> {
        if (!params.lobbyId) {
            setMessage('Lobby id is missing.');
            return;
        }

        setIsStarting(true);
        setMessage(null);

        const result = await startLobbyUseCase(params.lobbyId);

        setIsStarting(false);

        if (!result.ok) {
            setMessage(result.error.message);
            return;
        }

        navigation.navigate('GameControl', {
            sessionId: result.value.gameHistoryId,
            routeTitle: params.title,
            gameId: result.value.lobbyId,
        });
    }

    async function handleLeave(): Promise<void> {
        if (params.lobbyId) {
            await leaveLobbyUseCase(params.lobbyId);
        } else if (params.sessionId) {
            await leaveLobbyUseCase(Number(params.sessionId));
        }

        navigation.goBack();
    }

    return (
        <Background>
            <SafeAreaView style={styles.safeArea}>
                <View style={styles.card}>
                    <Text style={styles.title}>Lobby</Text>
                    <Text style={styles.text}>
                        {params.mode === 'created' ? 'You created the lobby.' : 'You joined the lobby.'}
                    </Text>
                    <Text style={styles.text}>
                        {isHost ? 'Role: Host' : 'Role: Player'}
                    </Text>
                    <Text style={styles.text}>Route: {params.title ?? 'Not selected'}</Text>
                    <Text style={styles.text}>
                        Lobby id: {params.lobbyId !== undefined ? params.lobbyId : params.sessionId ?? 'Not available'}
                    </Text>
                    
                    <Text style={styles.placeholder}>
                        Players in the lobby: {lobby?.userIds ? Object.keys(lobby.userIds).length : 0}
                    </Text>
                    
                    {/* Error & Host Notifications */}
                    {message ? <Text style={styles.errorText}>{message}</Text> : null}
                    {hostMessage ? <Text style={{color: '#2a5fd5', fontSize: 16, fontWeight: 'bold'}}>{hostMessage}</Text> : null}

                    <View style={styles.actions}>
                        {isHost && (
                            <CustomButton textColor="#ffffff" onPress={() => void startGame()}>
                                {isStarting ? 'Starting...' : 'Start Game'}
                            </CustomButton>
                        )}
                        <CustomButton border={false} color="transparent" onPress={() => void handleLeave()}>
                            Leave
                        </CustomButton>
                    </View>
                </View>
            </SafeAreaView>
        </Background>
    );
}

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        justifyContent: 'center',
        padding: 24,
    },
    card: {
        backgroundColor: 'rgba(255,255,255,0.85)',
        borderRadius: 20,
        padding: 24,
        gap: 12,
        marginHorizontal: 15,
    },
    title: {
        fontSize: 32,
        fontWeight: '800',
        color: '#111111',
    },
    text: {
        fontSize: 17,
        fontWeight: '600',
        color: '#111111',
    },
    placeholder: {
        marginTop: 8,
        fontSize: 15,
        lineHeight: 22,
        color: '#394150',
    },
    errorText: {
        color: '#b00020',
        fontSize: 14,
        fontWeight: '600',
    },
    actions: {
        marginTop: 16,
        gap: 10,
    },
});
