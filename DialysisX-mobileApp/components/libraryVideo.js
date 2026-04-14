import { StyleSheet, ImageBackground, Text, Pressable, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';

function LibraryVideo({ video, onPress }) {
    return (
        <Pressable onPress={() => onPress(video)}>
            <ImageBackground
                source={video.thumbnailUrl}
                style={styles.rootContainer}
                imageStyle={styles.image}
                resizeMode="cover"
            >
                <Text style={styles.title}>{video.title}</Text>
                <View style={styles.mapContainer}>
                    <Ionicons name="map-outline" size={24} color="white" />
                    <Text style={styles.lengthText}>{video.length}km</Text>
                </View>
            </ImageBackground>
        </Pressable>
    );
}

export default LibraryVideo;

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
    }
})
