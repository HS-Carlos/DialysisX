import {LinearGradient} from "expo-linear-gradient";
import {ImageBackground, StyleSheet} from 'react-native';
import {BackgroundProps} from "./ComponentsProps";

export function Background({children}: BackgroundProps   ) {
    return (
        <LinearGradient style={styles.container} colors={['#fff', '#000000']}>
            <ImageBackground
                source={require('../../assets/images/login-bg.jpg')}
                resizeMode="cover"
                style={styles.container}
                imageStyle={styles.image}
            >
                {children}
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