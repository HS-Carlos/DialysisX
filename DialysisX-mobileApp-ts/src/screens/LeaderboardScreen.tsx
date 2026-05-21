import {useEffect, useState} from 'react';
import {FlatList, SafeAreaView, StyleSheet, Text, View} from 'react-native';
import AntDesign from '@expo/vector-icons/AntDesign';
import {Background} from '../components/Background';
import {CustomButton} from '../components/customButtons/CustomButton';
import {LeaderboardEntry} from '../models/LeaderboardResult';
import {LeaderboardScreenProps} from './screenTypes';
import {getLeaderboardUseCase} from '../useCases/leaderboard/leaderboardUseCases';

export function LeaderboardScreen({navigation}: LeaderboardScreenProps) {
    const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
    const [message, setMessage] = useState('Loading leaderboard...');
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        void loadLeaderboard();
    }, []);

    async function loadLeaderboard(): Promise<void> {
        setIsLoading(true);
        setMessage('Loading leaderboard...');

        const leaderboardResult = await getLeaderboardUseCase();

        setIsLoading(false);

        if (!leaderboardResult.ok) {
            setMessage(leaderboardResult.error.message);
            return;
        }

        setEntries(leaderboardResult.value);
        setMessage(leaderboardResult.value.length > 0 ? 'Leaderboard' : 'No leaderboard results yet.');
    }

    function renderEntry({item, index}: {item: LeaderboardEntry; index: number}) {
        return (
            <View style={styles.entryRow}>
                <Text style={styles.rank}>#{index + 1}</Text>
                <View style={styles.entryInfo}>
                    <Text style={styles.name}>{item.username}</Text>
                    <Text style={styles.meta}>
                        {item.totalKilometers.toFixed(1)} km - {item.sessionsPlayed} sessions
                    </Text>
                </View>
            </View>
        );
    }

    return (
        <Background>
            <SafeAreaView style={styles.container}>
                <View style={styles.headerRow}>
                    <Text style={styles.title}>Leaderboard:</Text>
                    <CustomButton border={false} onPress={() => navigation.goBack()} color="transparent">
                        <AntDesign name="rollback" size={24} color="black" />
                    </CustomButton>
                </View>

                <View style={styles.card}>
                    <View style={styles.actions}>
                        <Text style={styles.status}>{message}</Text>
                        <CustomButton textColor="#fff" onPress={() => void loadLeaderboard()}>
                            {isLoading ? 'Loading...' : 'Refresh'}
                        </CustomButton>
                    </View>

                    <FlatList
                        data={entries}
                        keyExtractor={(item, index) => `${item.userId}-${index}`}
                        contentContainerStyle={styles.listContent}
                        renderItem={renderEntry}
                        ListEmptyComponent={
                            <Text style={styles.emptyText}>No leaderboard results to show.</Text>
                        }
                    />
                </View>
            </SafeAreaView>
        </Background>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        marginHorizontal: 30,
        marginVertical: 70,
        gap: 20,
    },
    headerRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    title: {
        fontSize: 28,
        fontWeight: '700',
    },
    card: {
        flex: 1,
        backgroundColor: '#fff',
        borderRadius: 20,
        opacity: 0.75,
        padding: 18,
    },
    actions: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: 12,
        marginBottom: 16,
    },
    status: {
        flex: 1,
        fontSize: 16,
        fontWeight: '600',
    },
    listContent: {
        gap: 10,
        paddingBottom: 12,
    },
    entryRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        borderWidth: 1,
        borderRadius: 20,
        padding: 12,
        backgroundColor: '#fff',
    },
    rank: {
        width: 52,
        fontSize: 20,
        fontWeight: '700',
    },
    entryInfo: {
        flex: 1,
        gap: 4,
    },
    name: {
        fontSize: 18,
        fontWeight: '600',
    },
    meta: {
        fontSize: 14,
        fontWeight: '400',
    },
    emptyText: {
        fontSize: 16,
        fontWeight: '500',
        textAlign: 'center',
        marginTop: 30,
    },
});
