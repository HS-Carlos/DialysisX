import {useEffect, useRef, useState} from 'react';
import {SafeAreaView, StyleSheet, Text, View} from 'react-native';
import AntDesign from '@expo/vector-icons/AntDesign';
import {useNavigation, useRoute} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {Background} from '../components/Background';
import {CustomButton} from '../components/customButtons/CustomButton';
import {sendPedalInput} from '../api/pedalApi';
import {updateSpeed} from '../api/gameCoordinatorApi';
import {secureAuthStore} from '../api/apiClient/apiClients';
import {NavigationParamList} from '../navigation/NavigationParamList';

type GameNavigation = NativeStackNavigationProp<NavigationParamList, 'GameControl'>;
type SpeedValues = {
    speed: number;
    cadence: number;
};

export function GameControlScreen() {
    const navigation = useNavigation<GameNavigation>();
    const route = useRoute();
    const params = route.params as NavigationParamList['GameControl'] | undefined;
    const sessionId = params?.sessionId ?? '';
    const routeTitle = params?.routeTitle ?? 'Game';

    const [username, setUsername] = useState('Patient');
    const [values, setValues] = useState<SpeedValues>({speed: 20, cadence: 20});
    const [message, setMessage] = useState<string | null>(null);
    const latestValues = useRef<SpeedValues>({speed: 20, cadence: 20});

    useEffect(() => {
        let isMounted = true;

        async function loadUsername(): Promise<void> {
            const storedUsername = await secureAuthStore.getUsernameAsync();

            if (isMounted && storedUsername) {
                setUsername(storedUsername);
            }
        }

        void loadUsername();

        return () => {
            isMounted = false;
        };
    }, []);

    useEffect(() => {
        const speedInterval = setInterval(() => {
            const nextValue = Math.max(0, Number((8 + Math.random() * 32).toFixed(1)));
            const nextValues = {speed: nextValue, cadence: nextValue};
            latestValues.current = nextValues;
            setValues(nextValues);
        }, 1000);

        return () => clearInterval(speedInterval);
    }, []);

    useEffect(() => {
        if (!sessionId) {
            return;
        }

        const sendInterval = setInterval(() => {
            void sendCurrentValues();
        }, 1500);

        return () => clearInterval(sendInterval);
    }, [sessionId, username]);

    async function sendCurrentValues(): Promise<void> {
        if (!sessionId) {
            setMessage('Game session is not active yet.');
            return;
        }

        const timestamp = new Date().toISOString();
        const currentSpeed = latestValues.current.speed;
        const currentCadence = latestValues.current.cadence;

        const pedalResult = await sendPedalInput({
            userId: username,
            cadence: currentCadence,
            timestamp,
            sessionId,
        });

        if (!pedalResult.ok) {
            setMessage(pedalResult.error.message);
            return;
        }

        const speedResult = await updateSpeed({
            sessionId,
            speed: currentSpeed,
            timestamp,
        });

        if (!speedResult.ok) {
            setMessage(speedResult.error.message);
            return;
        }

        setMessage('Connected');
    }

    return (
        <Background>
            <SafeAreaView style={styles.safeArea}>
                <View style={styles.backgroundContainer}>
                    <View style={styles.top}>
                        <Text style={styles.title}>{routeTitle}</Text>
                        <CustomButton border={false} onPress={() => navigation.goBack()} color="transparent">
                            <AntDesign name="rollback" size={24} color="black" />
                        </CustomButton>
                    </View>

                    <View style={styles.speedContainer}>
                        <Text style={styles.speedValue}>{values.speed.toFixed(1)}</Text>
                        <Text style={styles.speedUnit}>km/h</Text>
                    </View>

                    <Text style={styles.cadenceText}>Cadence: {values.cadence.toFixed(1)}</Text>
                    {message ? <Text style={styles.statusText}>{message}</Text> : null}

                    <View style={styles.buttonContainer}>
                        <CustomButton textColor="#fff" onPress={() => void sendCurrentValues()}>Send now</CustomButton>
                        <CustomButton border={false} onPress={() => navigation.goBack()} color="transparent">Back</CustomButton>
                    </View>
                </View>
            </SafeAreaView>
        </Background>
    );
}

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
    },
    backgroundContainer: {
        marginHorizontal: 30,
        marginVertical: 100,
        backgroundColor: '#fff',
        flex: 1,
        borderRadius: 20,
        opacity: 0.75,
        overflow: 'hidden',
        paddingHorizontal: 20,
        paddingVertical: 30,
        flexDirection: 'column',
        justifyContent: 'space-between',
    },
    top: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    title: {
        fontSize: 34,
        fontWeight: 'bold',
        flex: 1,
    },
    speedContainer: {
        width: 190,
        height: 190,
        borderRadius: 95,
        borderWidth: 4,
        borderColor: '#2a5fd5',
        alignSelf: 'center',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#fff',
    },
    speedValue: {
        fontSize: 46,
        fontWeight: '800',
    },
    speedUnit: {
        fontSize: 20,
        fontWeight: '500',
    },
    cadenceText: {
        fontSize: 24,
        fontWeight: '600',
        textAlign: 'center',
    },
    statusText: {
        color: '#111111',
        fontSize: 16,
        fontWeight: '600',
        textAlign: 'center',
    },
    buttonContainer: {
        flexDirection: 'row',
        gap: 15,
        justifyContent: 'flex-end',
    },
});
