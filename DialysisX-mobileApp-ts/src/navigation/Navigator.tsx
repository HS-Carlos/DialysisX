import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { NavigationParamList } from './NavigationParamList';
import { LoginScreen } from '../screens/LoginScreen';
import { LibraryScreen } from '../screens/LibraryScreen';
import { CameraScreen } from '../screens/CameraScreen';
import { ProfileScreen } from '../screens/ProfileScreen';
import { LeaderboardScreen } from '../screens/LeaderboardScreen';
import { GameControlScreen } from '../screens/GameControlScreen';



const Stack = createNativeStackNavigator<NavigationParamList>();

export function Navigator() {
    return (
        <NavigationContainer>
            <Stack.Navigator initialRouteName="Login">
                <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
                <Stack.Screen name="Library" component={LibraryScreen} />
                <Stack.Screen name="Camera" component={CameraScreen} />
                <Stack.Screen name="Profile" component={ProfileScreen} />
                <Stack.Screen name="Leaderboard" component={LeaderboardScreen} />
                <Stack.Screen name="GameControl" component={GameControlScreen} />
            </Stack.Navigator>
        </NavigationContainer>
    );
}