import {useEffect, useState} from 'react';
import {Alert, SafeAreaView, StyleSheet, Text, View} from 'react-native';
import {CameraView, type BarcodeScanningResult, useCameraPermissions} from 'expo-camera';
import {useIsFocused} from '@react-navigation/native';
import {Background} from '../components/Background';
import {CustomButton} from '../components/customButtons/CustomButton';
import {CameraScreenProps} from './screenTypes';
import {qrAuthenticateUseCase} from '../useCases/auth/authUseCases';

type ScanStatus = 'scanning' | 'authenticating' | 'success' | 'error';

function isExpiredQrTokenError(message: string): boolean {
    const normalizedMessage = message.toLowerCase();
    return normalizedMessage.includes('expired') || normalizedMessage.includes('qr session is invalid');
}

export function CameraScreen({navigation}: CameraScreenProps) {
    const isFocused = useIsFocused();
    const [permission, requestPermission] = useCameraPermissions();
    const [scanned, setScanned] = useState(false);
    const [scanStatus, setScanStatus] = useState<ScanStatus>('scanning');
    const [error, setError] = useState<string | null>(null);
    const [didAutoRequest, setDidAutoRequest] = useState(false);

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

        const result = await qrAuthenticateUseCase({token});

        if (!result.ok) {
            setScanStatus('error');
            setError(result.error.message);

            if (isExpiredQrTokenError(result.error.message)) {
                Alert.alert(
                    'QR code expired',
                    'This QR session is no longer valid. Generate a new QR code and scan it again.',
                    [{text: 'Scan Again', onPress: handleScanAgain}]
                );
            }

            return;
        }

        setScanStatus('success');
        setTimeout(() => navigation.navigate('Library'), 800);
    }

    function handleBack(): void {
        if (navigation.canGoBack()) {
            navigation.goBack();
        }
    }

    function handleScanAgain(): void {
        setScanned(false);
        setScanStatus('scanning');
        setError(null);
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

                        {navigation.canGoBack() && (
                            <CustomButton border={false} color="transparent" onPress={handleBack}>
                                Back
                            </CustomButton>
                        )}
                    </View>
                </SafeAreaView>
            </Background>
        );
    }

    return (
        <Background>
            <SafeAreaView style={styles.container}>
                <View style={styles.cameraCard}>
                    {isFocused && (
                        <CameraView
                            style={StyleSheet.absoluteFill}
                            facing="back"
                            barcodeScannerSettings={{barcodeTypes: ['qr']}}
                            onBarcodeScanned={scanned ? undefined : (result) => void handleBarcodeScanned(result)}
                        />
                    )}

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

                        {scanStatus === 'success' && (
                            <Text style={styles.overlayHint}>
                                The login request was sent automatically.
                            </Text>
                        )}

                        {error ? <Text style={styles.errorText}>{error}</Text> : null}

                        <View style={styles.actions}>
                            {(scanStatus === 'error' || scanStatus === 'success') && (
                                <CustomButton onPress={handleScanAgain}>Scan Again</CustomButton>
                            )}
                            {navigation.canGoBack() && (
                                <CustomButton border={false} color="transparent" textColor="#ffffff" onPress={handleBack}>
                                    Back
                                </CustomButton>
                            )}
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
    actions: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        minHeight: 42,
    },
});
