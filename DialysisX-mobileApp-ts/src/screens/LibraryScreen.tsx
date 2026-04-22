import {useMemo, useState} from 'react';
import {FlatList, Pressable, SafeAreaView, StyleSheet, Text, View, useWindowDimensions} from 'react-native';
import {useNavigation, useRoute} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {Background} from '../components/Background';
import {SettingsButton} from '../components/customButtons/SettingsButton';
import {SettingsModal} from '../components/SettingsModal';
import {memoryStore, secureAuthStore} from '../api/apiClient/apiClients';
import {NavigationParamList} from '../navigation/NavigationParamList';

type LibraryNavigation = NativeStackNavigationProp<NavigationParamList, 'Library'>;

type LibraryTile = {
    id: string;
    title: string;
    subtitle: string;
    accentColor: string;
    onPress: () => void;
};

export function LibraryScreen() {
    const navigation = useNavigation<LibraryNavigation>();
    const route = useRoute();
    const {width} = useWindowDimensions();
    const [isSettingOpened, setIsSettingOpened] = useState(false);

    const routeParams = route.params as NavigationParamList['Library'];
    const username = routeParams?.username?.trim() || 'Patient';

    async function handleLogout(): Promise<void> {
        memoryStore.clearAccessToken();
        await secureAuthStore.clearUsernameAsync();
        await secureAuthStore.clearRefreshTokenAsync();
        navigation.reset({
            index: 0,
            routes: [{name: 'Login'}],
        });
    }

    const tiles = useMemo<LibraryTile[]>(() => [
        {
            id: 'scan-qr',
            title: 'QR Connect',
            subtitle: 'Scan a tablet QR session and authenticate the ride.',
            accentColor: '#2a5fd5',
            onPress: () => navigation.navigate('Camera'),
        },
        {
            id: 'pedals',
            title: 'Pedal Input',
            subtitle: 'Open the control screen and send cadence to the API.',
            accentColor: '#138a72',
            onPress: () => navigation.navigate('GameControl'),
        },
        {
            id: 'profile',
            title: 'Profile',
            subtitle: 'Review the patient profile UI and local details.',
            accentColor: '#d97706',
            onPress: () => navigation.navigate('Profile'),
        },
        {
            id: 'leaderboard',
            title: 'Leaderboard',
            subtitle: 'Open the leaderboard screen placeholder for later API work.',
            accentColor: '#9333ea',
            onPress: () => navigation.navigate('Leaderboard'),
        },
    ], [navigation]);

    const horizontalPadding = 20;
    const columnGap = 14;
    const cardWidth = Math.max(140, (width - (horizontalPadding * 2) - columnGap) / 2);

    return (
        <Background>
            <SafeAreaView style={styles.rootContainer}>
                <View style={styles.topContainer}>
                    <View>
                        <Text style={styles.heading}>Library:</Text>
                        <Text style={styles.subheading}>Welcome back, {username}</Text>
                    </View>
                    <SettingsButton onPress={() => setIsSettingOpened(true)} />
                </View>

                <FlatList
                    data={tiles}
                    keyExtractor={(item) => item.id}
                    numColumns={2}
                    contentContainerStyle={styles.listContent}
                    columnWrapperStyle={styles.columnWrapper}
                    renderItem={({item}) => (
                        <Pressable
                            style={({pressed}) => [
                                styles.gridItem,
                                {width: cardWidth, borderTopColor: item.accentColor},
                                pressed && styles.gridItemPressed,
                            ]}
                            onPress={item.onPress}
                        >
                            <View style={[styles.badge, {backgroundColor: item.accentColor}]} />
                            <Text style={styles.cardTitle}>{item.title}</Text>
                            <Text style={styles.cardSubtitle}>{item.subtitle}</Text>
                        </Pressable>
                    )}
                    ListHeaderComponent={
                        <View style={styles.heroCard}>
                            <Text style={styles.heroEyebrow}>DialysisX mobile</Text>
                            <Text style={styles.heroTitle}>Choose what you want to control next.</Text>
                            <Text style={styles.heroDescription}>
                                This replaces the old mock video library with the real mobile feature entry points.
                            </Text>
                        </View>
                    }
                />

                <SettingsModal
                    isVisible={isSettingOpened}
                    setIsVisible={setIsSettingOpened}
                    onProfilePress={() => navigation.navigate('Profile')}
                    onLeaderBoardPress={() => navigation.navigate('Leaderboard')}
                    onScanQrPress={() => navigation.navigate('Camera')}
                    onLogoutPress={() => {
                        void handleLogout();
                    }}
                />
            </SafeAreaView>
        </Background>
    );
}

const styles = StyleSheet.create({
    rootContainer: {
        flex: 1,
        margin: 12,
        gap: 20,
    },
    topContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 8,
        paddingTop: 6,
    },
    heading: {
        fontSize: 32,
        fontWeight: 'bold',
        marginLeft: 12,
        color: '#111111',
    },
    subheading: {
        marginTop: 4,
        marginLeft: 12,
        fontSize: 15,
        color: '#394150',
        fontWeight: '500',
    },
    listContent: {
        paddingHorizontal: 10,
        paddingBottom: 16,
        gap: 14,
    },
    columnWrapper: {
        gap: 14,
        marginBottom: 14,
    },
    heroCard: {
        backgroundColor: 'rgba(255,255,255,0.82)',
        borderRadius: 24,
        padding: 20,
        marginBottom: 8,
    },
    heroEyebrow: {
        fontSize: 13,
        fontWeight: '700',
        textTransform: 'uppercase',
        letterSpacing: 1,
        color: '#2a5fd5',
        marginBottom: 10,
    },
    heroTitle: {
        fontSize: 28,
        fontWeight: '800',
        lineHeight: 34,
        color: '#111111',
    },
    heroDescription: {
        marginTop: 10,
        fontSize: 15,
        lineHeight: 22,
        color: '#394150',
    },
    gridItem: {
        minHeight: 172,
        backgroundColor: 'rgba(255,255,255,0.82)',
        borderRadius: 22,
        padding: 18,
        borderTopWidth: 6,
        justifyContent: 'flex-start',
    },
    gridItemPressed: {
        opacity: 0.8,
    },
    badge: {
        width: 38,
        height: 7,
        borderRadius: 99,
        marginBottom: 16,
    },
    cardTitle: {
        fontSize: 20,
        fontWeight: '800',
        color: '#111111',
        marginBottom: 10,
    },
    cardSubtitle: {
        fontSize: 14,
        lineHeight: 20,
        color: '#475467',
    },
});
