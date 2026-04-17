import { useEffect, useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Background } from '../components/Background';
import { NavigationParamList } from '../navigation/NavigationParamList';
import { qrAuthenticate } from '../api/authApi';

type CameraNavigation = NativeStackNavigationProp<NavigationParamList, 'Camera'>;
type ScanStatus = 'scanning' | 'authenticating' | 'success' | 'error';

export function CameraScreen() {
    const navigation = useNavigation<CameraNavigation>();
    const [permission, requestPermission] = useCameraPermissions();
    const [scanned, setScanned] = useState(false);
    const [scanStatus, setScanStatus] = useState<ScanStatus>('scanning');
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    useEffect(() => {
        if (permission && !permission.granted && permission.canAskAgain) {
            requestPermission();
        }
    }, [permission]);

    async function handleBarcodeScanned({ data }: { data: string }) {
        setScanned(true);
        setScanStatus('authenticating');
        setErrorMessage(null);

        const result = await qrAuthenticate({ token: data });

        if (!result.ok) {
            setScanStatus('error');
            setErrorMessage(result.error.message);
            return;
        }

        setScanStatus('success');
    }

    function handleScanAgain() {
        setScanned(false);
        setScanStatus('scanning');
        setErrorMessage(null);
    }

    if (!permission) {
        return (
            <Background>
                <View style={styles.centered}>
                    <Text style={styles.text}>Loading camera...</Text>
                </View>
            </Background>
        );
    }

    if (!permission.granted) {
        return (
            <Background>
                <View style={styles.centered}>
                    <Text style={styles.text}>Camera permission is required to scan QR codes.</Text>
                    {permission.canAskAgain ? (
                        <Pressable style={styles.button} onPress={requestPermission}>
                            <Text style={styles.buttonText}>Allow Camera</Text>
                        </Pressable>
                    ) : (
                        <Text style={styles.subText}>Enable camera access in system settings.</Text>
                    )}
                    <Pressable style={[styles.button, styles.buttonSecondary]} onPress={() => navigation.goBack()}>
                        <Text style={styles.buttonText}>Back</Text>
                    </Pressable>
                </View>
            </Background>
        );
    }

    return (
        <Background>
            <View style={styles.container}>
                <View style={styles.cameraCard}>
                    <CameraView
                        style={StyleSheet.absoluteFill}
                        facing="back"
                        barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
                        onBarcodeScanned={scanned ? undefined : handleBarcodeScanned}
                    />

                    <View style={styles.overlay}>
                        <Text style={styles.overlayTitle}>
                            {scanStatus === 'scanning' && 'Scan QR Code'}
                            {scanStatus === 'authenticating' && 'Authenticating...'}
                            {scanStatus === 'success' && 'Session authenticated!'}
                            {scanStatus === 'error' && 'Authentication failed'}
                        </Text>

                        {errorMessage && (
                            <Text style={styles.errorText}>{errorMessage}</Text>
                        )}

                        <View style={styles.actions}>
                            {scanStatus === 'error' && (
                                <Pressable style={styles.button} onPress={handleScanAgain}>
                                    <Text style={styles.buttonText}>Try again</Text>
                                </Pressable>
                            )}
                            <Pressable style={[styles.button, styles.buttonSecondary]} onPress={() => navigation.goBack()}>
                                <Text style={styles.buttonText}>Back</Text>
                            </Pressable>
                        </View>
                    </View>
                </View>
            </View>
        </Background>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    centered: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        gap: 16,
        paddingHorizontal: 24,
    },
    text: {
        color: '#fff',
        fontSize: 16,
        textAlign: 'center',
    },
    subText: {
        color: '#aaa',
        fontSize: 14,
        textAlign: 'center',
    },
    cameraCard: {
        flex: 1,
        marginHorizontal: 30,
        marginVertical: 90,
        borderRadius: 20,
        overflow: 'hidden',
        backgroundColor: '#000',
    },
    overlay: {
        position: 'absolute',
        left: 16,
        right: 16,
        bottom: 24,
        backgroundColor: 'rgba(0,0,0,0.85)',
        borderRadius: 16,
        padding: 16,
        gap: 10,
    },
    overlayTitle: {
        color: '#fff',
        fontSize: 18,
        fontWeight: '700',
        textAlign: 'center',
    },
    errorText: {
        color: '#ff6b6b',
        fontSize: 14,
        textAlign: 'center',
    },
    actions: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        gap: 8,
    },
    button: {
        backgroundColor: '#ffffff',
        paddingVertical: 10,
        paddingHorizontal: 20,
        borderRadius: 8,
    },
    buttonSecondary: {
        backgroundColor: 'transparent',
        borderWidth: 1,
        borderColor: '#ffffff',
    },
    buttonText: {
        color: '#000',
        fontWeight: '600',
        fontSize: 14,
    },
});
