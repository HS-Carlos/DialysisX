import {ImageBackground, Pressable, StyleSheet, Text, View} from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import {VideoRoute} from '../models/VideoRoute';

type LibraryVideoProps = {
    route: VideoRoute;
    onPress: (route: VideoRoute) => void;
};

function formatLength(route: VideoRoute): string {
    return '00';
}

export function LibraryVideo({route, onPress}: LibraryVideoProps) {
    return (
        <Pressable onPress={() => onPress(route)}>
            <ImageBackground
                source={route.thumbnail ? {uri: route.thumbnail} : require('../../assets/images/login-bg.jpg')}
                style={styles.rootContainer}
                imageStyle={styles.image}
                resizeMode="cover"
            >
                <Text style={styles.title}>{route.city || route.routeName || 'Route'}</Text>
                <View style={styles.mapContainer}>
                    <Ionicons name="map-outline" size={24} color="white" />
                    <Text style={styles.lengthText}>{formatLength(route)}km</Text>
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
});
