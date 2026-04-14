import { StyleSheet, Text, View, Dimensions, SafeAreaView, FlatList } from 'react-native';
import SettingsButton from "../components/SettingsButton";
import { useState } from "react";
import { MOCK_VIDEOS } from '../MOCK/videos';
import LibraryVideo from "../components/libraryVideo";
import SettingsModal from "../components/SettingsModal";
import VideoModal from "../components/VideoModal";

function LibraryScreen({ onProfileScreen, onLeaderboardScreen, onCameraScreen }) {
    const [isSettingOpened, setIsSettingOpened] = useState(false);
    const [isVideoModalOpened, setIsVideoModalOpened] = useState(false);
    const [selectedVideo, setSelectedVideo] = useState(null);
    const [videos] = useState(MOCK_VIDEOS);

    function openSettingsHandler() {
        setIsSettingOpened(true);
    }

    function openVideoModalHandler(video) {
        setIsVideoModalOpened(true);
        setSelectedVideo(video);
    }

    return (
        <SafeAreaView style={styles.rootContainer}>
            <View style={styles.topContainer}>
                <Text style={styles.text}>Library:</Text>
                <SettingsButton onPress={openSettingsHandler} />
            </View>
            <FlatList
                data={videos}
                keyExtractor={(item) => item.id}
                numColumns={3}
                contentContainerStyle={styles.listContent}
                columnWrapperStyle={styles.columnWrapper}
                renderItem={({ item }) => (
                    <View style={styles.gridItem}>
                        <LibraryVideo video={item} onPress={openVideoModalHandler} />
                    </View>
                )}
            >
            </FlatList>
            <SettingsModal
                isVisible={isSettingOpened}
                setIsVisible={setIsSettingOpened}
                onProfilePress={onProfileScreen}
                onLeaderBoardPress={onLeaderboardScreen}
                onScanQrPress={onCameraScreen}
            >
            </SettingsModal>
            <VideoModal isVisible={isVideoModalOpened} setIsVisible={setIsVideoModalOpened} video={selectedVideo} />
        </SafeAreaView>
    );
}

export default LibraryScreen;

const styles = StyleSheet.create({
    rootContainer: {
        flex: 1,
        margin: 12,
        flexDirection: 'column',
        gap: 20,
    },
    topContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    text: {
        fontSize: 32,
        fontWeight: 'bold',
        marginLeft: 20,
    },
    listContent: {
        paddingHorizontal: 10,
        paddingBottom: 12,
    },
    columnWrapper: {
        gap: 10,
        marginBottom: 20,
    },
    gridItem: {
        width: (Dimensions.get('window').width - (12 * 3) - (8 * 3)) / 3,
    },
})
