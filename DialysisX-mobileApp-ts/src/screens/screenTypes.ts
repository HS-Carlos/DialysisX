import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {NavigationParamList} from '../navigation/NavigationParamList';

export type LoginScreenProps = NativeStackScreenProps<NavigationParamList, 'Login'> & {
    onLoginSuccess: (username: string) => void;
};

export type LibraryScreenProps = NativeStackScreenProps<NavigationParamList, 'Library'> & {
    onLogoutSuccess: () => void;
};

export type CameraScreenProps = NativeStackScreenProps<NavigationParamList, 'Camera'>;
export type ProfileScreenProps = NativeStackScreenProps<NavigationParamList, 'Profile'>;
export type LiveResultsScreenProps = NativeStackScreenProps<NavigationParamList, 'LiveResults'> & {
    route: { params?: { sessionId?: string } };
};
export type LobbyScreenProps = NativeStackScreenProps<NavigationParamList, 'Lobby'>;
export type GameControlScreenProps = NativeStackScreenProps<NavigationParamList, 'GameControl'>;
export type SignupScreenProps = NativeStackScreenProps<NavigationParamList, 'Signup'>;
