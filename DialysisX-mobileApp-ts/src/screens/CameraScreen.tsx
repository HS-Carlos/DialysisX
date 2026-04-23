import {useEffect, useState} from 'react';
import {SafeAreaView, StyleSheet, Text, TextInput, View} from 'react-native';
import {CameraView, type BarcodeScanningResult, useCameraPermissions} from 'expo-camera';
import {useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {qrAuthenticate} from '../api/authApi';
import {Background} from '../components/Background';
import {CustomButton} from '../components/customButtons/CustomButton';
import {NavigationParamList} from '../navigation/NavigationParamList';

type CameraNavigation = NativeStackNavigationProp<NavigationParamList, 'Camera'>;
type ScanStatus = 'scanning' | 'authenticating' | 'success' | 'error';

export function CameraScreen() {
    const navigation = useNavigation<CameraNavigation>();
    const [permission, requestPermission] = useCameraPermissions();
    const [scanned, setScanned] = useState(false);
    const [scanStatus, setScanStatus] = useState<ScanStatus>('scanning');
    const [error, setError] = useState<string | null>(null);
    const [didAutoRequest, setDidAutoRequest] = useState(false);
    const [devToken, setDevToken] = useState('');

    useEffect(() => {
        if (!permission || permission.granted || didAutoRequest) {
            return;
        }

        if (permission.canAskAgain) {
            setDidAutoRequest(true);
            void requestPermission();
        }
    }, [permission, didAutoRequest, requestPermission]);

    function extractQrToken(rawValue: string): string {
        const trimmedValue = rawValue.trim();

        if (!trimmedValue) return '';
        if (!trimmedValue.includes('://')) return trimmedValue;

        try {
            const url = new URL(trimmedValue);
            const tokenFromQuery = url.searchParams.get('token');

            if (tokenFromQuery) return tokenFromQuery.trim();

            const pathSegments = url.pathname.split('/').filter(Boolean);
            return pathSegments[pathSegments.length - 1]?.trim() ?? trimmedValue;
        }
        catch {
            return trimmedValue;
        }
    }

    async function handleBarcodeScanned({data}: BarcodeScanningResult): Promise<void> {
        const token = extractQrToken(data);

        if (!token) {
            setError('Scanned QR code does not contain a valid session token.');
            return;
        }

        setScanned(true);
        setScanStatus('authenticating');
        setError(null);

        const result = await qrAuthenticate({token});

        if (!result.ok) {
            setScanStatus('error');
            setError(result.error.message);
            return;
        }

        setScanStatus('success');
    }

    function handleBack(): void {
        navigation.goBack();
    }

    function handleScanAgain(): void {
        setScanned(false);
        setScanStatus('scanning');
        setError(null);
        setDevToken('');
    }

    if (!permission) {
        return (
            <Background>
                <View style={styles.loadingContainer}>
                    <Text style={styles.loadingText}>Loading camera...</Text>
                </View>
            </Background>
        );
    }

    if (!permission.granted) {
        return (
            <Background>
                <SafeAreaView style={styles.container}>
                    <View style={[styles.cameraCard, styles.centered]}>
                        <Text style={styles.permissionText}>
                            Camera permission is required to scan QR codes.
                        </Text>

                        {permission.canAskAgain ? (
                            <CustomButton textColor="#ffffff" onPress={() => void requestPermission()}>
                                Allow Camera
                            </CustomButton>
                        ) : (
                            <Text style={styles.permissionHelpText}>
                                Permission denied. Enable camera access in system settings.
                            </Text>
                        )}

                        <CustomButton border={false} color="transparent" onPress={handleBack}>
                            Back
                        </CustomButton>
                    </View>
                </SafeAreaView>
            </Background>
        );
    }

    return (
        <Background>
            <SafeAreaView style={styles.container}>
                <View style={styles.cameraCard}>
                    <CameraView
                        style={StyleSheet.absoluteFill}
                        facing="back"
                        barcodeScannerSettings={{barcodeTypes: ['qr']}}
                        onBarcodeScanned={scanned ? undefined : (result) => void handleBarcodeScanned(result)}
                    />

                    <View style={styles.overlay}>
                        <Text style={styles.overlayTitle}>
                            {scanStatus === 'scanning' && 'Scan QR Code'}
                            {scanStatus === 'authenticating' && 'Authenticating...'}
                            {scanStatus === 'success' && 'Session authenticated!'}
                            {scanStatus === 'error' && 'Authentication failed'}
                        </Text>

                        {scanStatus === 'scanning' && (
                            <Text style={styles.overlayHint}>
                                Point the camera at the tablet QR session token.
                            </Text>
                        )}

                        {error ? <Text style={styles.errorText}>{error}</Text> : null}

                        {__DEV__ && scanStatus === 'scanning' && (
                            <View style={styles.devContainer}>
                                <Text style={styles.devLabel}>DEV — paste token</Text>
                                <TextInput
                                    style={styles.devInput}
                                    placeholder="QR token..."
                                    placeholderTextColor="#888"
                                    value={devToken}
                                    onChangeText={setDevToken}
                                    autoCapitalize="none"
                                />
                                <CustomButton
                                    textColor="#000000"
                                    onPress={() => {
                                        if (devToken.trim()) {
                                            void handleBarcodeScanned({data: devToken.trim()} as BarcodeScanningResult);
                                        }
                                    }}
                                >
                                    Use Token
                                </CustomButton>
                            </View>
                        )}

                        <View style={styles.actions}>
                            {scanStatus === 'error' && (
                                <CustomButton onPress={handleScanAgain}>Scan Again</CustomButton>
                            )}
                            <CustomButton border={false} color="transparent" textColor="#ffffff" onPress={handleBack}>
                                Back
                            </CustomButton>
                        </View>
                    </View>
                </View>
            </SafeAreaView>
        </Background>
    );
}

const styles = StyleSheet.create({
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    loadingText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#111111',
    },
    container: {
        flex: 1,
    },
    cameraCard: {
        flex: 1,
        marginHorizontal: 30,
        marginVertical: 90,
        borderRadius: 20,
        overflow: 'hidden',
        backgroundColor: '#000000',
    },
    centered: {
        justifyContent: 'center',
        alignItems: 'center',
        gap: 12,
        paddingHorizontal: 20,
    },
    permissionText: {
        textAlign: 'center',
        color: '#ffffff',
        fontSize: 16,
        lineHeight: 22,
    },
    permissionHelpText: {
        textAlign: 'center',
        color: '#ffffff',
        fontSize: 14,
        lineHeight: 20,
    },
    overlay: {
        position: 'absolute',
        left: 16,
        right: 16,
        bottom: 24,
        backgroundColor: 'rgba(0,0,0,0.85)',
        borderRadius: 16,
        padding: 14,
        gap: 8,
    },
    overlayTitle: {
        color: '#ffffff',
        fontSize: 18,
        fontWeight: '700',
        textAlign: 'center',
    },
    overlayHint: {
        color: '#d0d7e2',
        fontSize: 13,
        textAlign: 'center',
        lineHeight: 18,
    },
    errorText: {
        color: '#fca5a5',
        fontSize: 13,
        lineHeight: 18,
        textAlign: 'center',
    },
    devContainer: {
        gap: 8,
        borderTopWidth: 1,
        borderTopColor: '#444',
        paddingTop: 10,
    },
    devLabel: {
        color: '#f0a500',
        fontSize: 11,
        fontWeight: '700',
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    devInput: {
        backgroundColor: '#1a1a1a',
        color: '#fff',
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 8,
        fontSize: 13,
        borderWidth: 1,
        borderColor: '#555',
    },
    actions: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        minHeight: 42,
    },
});
