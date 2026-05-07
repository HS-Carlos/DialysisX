import {useEffect, useState} from 'react';
import {FlatList, SafeAreaView, StyleSheet, Text, View} from 'react-native';
import AntDesign from '@expo/vector-icons/AntDesign';
import {useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {Background} from '../components/Background';
import {CustomButton} from '../components/customButtons/CustomButton';
import {getLiveResults} from '../api/leaderboardApi';
import {getSelectedRoute} from '../api/routesApi';
import {LiveResultEntry} from '../models/LeaderboardResult';
import {NavigationParamList} from '../navigation/NavigationParamList';

type LiveResultsNavigation = NativeStackNavigationProp<NavigationParamList, 'LiveResults'>;

export function LiveResultsScreen() {
    const navigation = useNavigation<LiveResultsNavigation>();
    const [entries, setEntries] = useState<LiveResultEntry[]>([]);
    const [message, setMessage] = useState('Loading live results...');
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        void loadLiveResults();
    }, []);

    async function loadLiveResults(): Promise<void> {
        setIsLoading(true);
        setMessage('Loading live results...');

        const selectedRouteResult = await getSelectedRoute();

        if (!selectedRouteResult.ok) {
            setIsLoading(false);
            setMessage(selectedRouteResult.error.message);
            return;
        }

        const sessionId = selectedRouteResult.value.videoId;

        if (!sessionId) {
            setIsLoading(false);
            setMessage('No active lobby selected.');
            setEntries([]);
            return;
        }

        const liveResultsResult = await getLiveResults(sessionId);

        setIsLoading(false);

        if (!liveResultsResult.ok) {
            setMessage(liveResultsResult.error.message);
            return;
        }

        setEntries(liveResultsResult.value.entries ?? []);
        setMessage((liveResultsResult.value.entries?.length ?? 0) > 0 ? 'Live results' : 'No results yet.');
    }

    function renderEntry({item}: {item: LiveResultEntry}) {
        return (
            <View style={styles.entryRow}>
                <Text style={styles.rank}>#{item.rank}</Text>
                <View style={styles.entryInfo}>
                    <Text style={styles.name}>{item.displayName || item.userId}</Text>
                    <Text style={styles.meta}>
                        Speed {item.speed.toFixed(1)} - Distance {item.position.toFixed(1)} m
                    </Text>
                </View>
            </View>
        );
    }

    return (
        <Background>
            <SafeAreaView style={styles.container}>
                <View style={styles.headerRow}>
                    <Text style={styles.title}>Live Results:</Text>
                    <CustomButton border={false} onPress={() => navigation.goBack()} color="transparent">
                        <AntDesign name="rollback" size={24} color="black" />
                    </CustomButton>
                </View>

                <View style={styles.card}>
                    <View style={styles.actions}>
                        <Text style={styles.status}>{message}</Text>
                        <CustomButton textColor="#fff" onPress={() => void loadLiveResults()}>
                            {isLoading ? 'Loading...' : 'Refresh'}
                        </CustomButton>
                    </View>

                    <FlatList
                        data={entries}
                        keyExtractor={(item, index) => `${item.userId}-${item.rank}-${index}`}
                        contentContainerStyle={styles.listContent}
                        renderItem={renderEntry}
                        ListEmptyComponent={
                            <Text style={styles.emptyText}>No live results to show.</Text>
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
