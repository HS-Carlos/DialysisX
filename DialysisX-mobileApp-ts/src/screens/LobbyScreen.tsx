import {SafeAreaView, StyleSheet, Text, View} from 'react-native';
import {useNavigation, useRoute} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {Background} from '../components/Background';
import {CustomButton} from '../components/customButtons/CustomButton';
import {NavigationParamList} from '../navigation/NavigationParamList';
import {getLobbyById} from "../api/lobbyApi";
import {useEffect, useState} from "react";
import {LobbyGame} from "../models/LobbyGame";

type LobbyNavigation = NativeStackNavigationProp<NavigationParamList, 'Lobby'>;

export function LobbyScreen() {
    const navigation = useNavigation<LobbyNavigation>();
    const route = useRoute();
    const params = route.params as NavigationParamList['Lobby'];

    const [lobby, setLobby] = useState<LobbyGame | null>(null);

    useEffect(() => {
        if (!params.lobbyId) return;

        async function fetchLobby(): Promise<void> {
            const result = await getLobbyById(params.lobbyId!);

            if (result.ok) {
                setLobby(result.value);
            }
        }

        void fetchLobby();

        const intervalId = setInterval(() => {
            void fetchLobby();
        }, 2000);

        return () => clearInterval(intervalId);
    }, [params.lobbyId]);

    return (
        <Background>
            <SafeAreaView style={styles.safeArea}>
                <View style={styles.card}>
                    <Text style={styles.title}>Lobby</Text>
                    <Text style={styles.text}>
                        {params.mode === 'created' ? 'You created the lobby.' : 'You joined the lobby.'}
                    </Text>
                    <Text style={styles.text}>Route: {params.title ?? 'Not selected'}</Text>
                    <Text style={styles.text}>
                        Lobby id: {params.lobbyId !== undefined ? params.lobbyId : params.sessionId ?? 'Not available'}
                    </Text>
                    <Text style={styles.placeholder}>
                        Players in the lobby: {lobby?.userIds.length ?? 0}
                    </Text>

                    <View style={styles.actions}>
                        <CustomButton textColor="#ffffff" onPress={() => navigation.navigate('GameControl', {
                            sessionId: params.sessionId,
                            routeTitle: params.title,
                        })}>
                            Start Game
                        </CustomButton>
                        <CustomButton border={false} color="transparent" onPress={() => navigation.goBack()}>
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
    actions: {
        marginTop: 16,
        gap: 10,
    },
});
