import {ImageBackground, Pressable, StyleSheet, Text, View} from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import {GameVideo} from '../models/GameVideo';
import {LobbyGame} from '../models/LobbyGame';

type LibraryVideoProps = {
    lobby: LobbyGame;
    video: GameVideo | null;
    onPress: () => void;
};

function getLobbyStateText(lobby: LobbyGame): string {
    if (lobby.state === 0 || lobby.state === 'waiting') return 'Waiting';
    if (lobby.state === 1 || lobby.state === 'started') return 'Started';
    return 'Finished';
}

export function LibraryVideo({lobby, video, onPress}: LibraryVideoProps) {
    return (
        <Pressable onPress={onPress}>
            <ImageBackground
                source={video?.thumbnail ? {uri: video.thumbnail} : require('../../assets/images/login-bg.jpg')}
                style={styles.rootContainer}
                imageStyle={styles.image}
                resizeMode="cover"
            >
                <Text style={styles.title}>{video?.routeName ?? `Lobby #${lobby.id}`}</Text>
                <View style={styles.mapContainer}>
                    <Ionicons name="map-outline" size={24} color="white" />
                    <Text style={styles.lengthText}>{video ? video.city : 'Route missing'}</Text>
                </View>
                <View style={styles.mapContainer}>
                    <Ionicons name="people-outline" size={22} color="white" />
                    <Text style={styles.lengthText}>
                        {lobby.userIds ? Object.keys(lobby.userIds).length : 0}/4
                    </Text>
                </View>
                <View style={styles.statusBadge}>
                    <Text style={styles.statusText}>{getLobbyStateText(lobby)}</Text>
                </View>
            </ImageBackground>
        </Pressable>
    );
}

const styles = StyleSheet.create({
    rootContainer: {
        aspectRatio: 0.75,
        borderWidth: 3,
        borderColor: 'black',
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 20,
        backgroundColor: 'black',
        flexDirection: 'column',
        gap: 5,
        paddingHorizontal: 8,
    },
    image: {
        borderRadius: 18,
        overflow: 'hidden',
    },
    title: {
        paddingHorizontal: 8,
        fontSize: 20,
        fontWeight: 'bold',
        color: 'white',
        textAlign: 'center',
    },
    mapContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
    },
    lengthText: {
        color: 'white',
        fontSize: 20,
        fontWeight: '500',
    },
    statusBadge: {
        backgroundColor: 'rgba(0,0,0,0.65)',
        borderRadius: 8,
        paddingHorizontal: 8,
        paddingVertical: 4,
        marginTop: 4,
    },
    statusText: {
        color: 'white',
        fontSize: 13,
        fontWeight: '700',
    },
});
