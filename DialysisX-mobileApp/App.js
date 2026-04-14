import { StatusBar } from 'expo-status-bar';
import { ImageBackground, StyleSheet, Text, View } from 'react-native';
import LoginScreen from './screens/LoginScreen';
import { LinearGradient } from "expo-linear-gradient";
import { useState } from "react";
import LibraryScreen from "./screens/LibraryScreen";
import ProfileScreen from "./screens/ProfileScreen";
import LeaderboardScreen from "./screens/LeaderboardScreen";
import CameraScreen from "./screens/CameraScreen";

export default function App() {
    const [screen, setScreen] = useState(<LoginScreen onPress={openLibraryScreenHandler} />);

    function openLibraryScreenHandler() {
        setScreen(
            <LibraryScreen
                onProfileScreen={openProfileScreenHandler}
                onLeaderboardScreen={openLeaderboardScreenHandler}
                onCameraScreen={openCameraScreenHandler}
            />
        );
    }

    function openProfileScreenHandler() {
        setScreen(<ProfileScreen onBackPress={openLibraryScreenHandler} />)
    }

    function openLeaderboardScreenHandler() {
        setScreen(<LeaderboardScreen onBackPress={openLibraryScreenHandler} />)
    }

    function openCameraScreenHandler() {
        setScreen(<CameraScreen onBackPress={openLibraryScreenHandler} />)
    }


  return (
      <LinearGradient style={styles.container} colors={['#fff', '#000000']}>
          <ImageBackground
              source={require('./assets/images/login-bg.jpg')}
              resizeMode="cover"
              style={styles.container}
              imageStyle={styles.image}
          >
              {screen}
              <StatusBar style="auto" />
          </ImageBackground>
      </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  image: {
    opacity: 0.15,
  }
});
