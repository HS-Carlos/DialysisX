import {useEffect, useState} from 'react';
import {SafeAreaView, StyleSheet, Text, TextInput, View} from 'react-native';
import {CameraView, type BarcodeScanningResult, useCameraPermissions} from 'expo-camera';
import {useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {qrAuthenticate} from '../api/authApi';
import {secureAuthStore} from '../api/apiClient/apiClients';
import {Background} from '../components/Background';
import {CustomButton} from '../components/customButtons/CustomButton';
import {NavigationParamList} from '../navigation/NavigationParamList';

type CameraNavigation = NativeStackNavigationProp<NavigationParamList, 'Camera'>;

export function CameraScreen() {
    const navigation = useNavigation<CameraNavigation>();
    const [permission, requestPermission] = useCameraPermissions();
    const [scanned, setScanned] = useState(false);
    const [scannedValue, setScannedValue] = useState('');
    const [qrToken, setQrToken] = useState('');
    const [username, setUsername] = useState<string | null>(null);
    const [password, setPassword] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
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

    useEffect(() => {
        let isMounted = true;

        async function loadStoredUsername(): Promise<void> {
            const storedUsername = await secureAuthStore.getUsernameAsync();

            if (isMounted) {
                setUsername(storedUsername);
            }
        }

        void loadStoredUsername();

        return () => {
            isMounted = false;
        };
    }, []);

    function extractQrToken(rawValue: string): string {
        const trimmedValue = rawValue.trim();

        if (!trimmedValue) {
            return '';
        }

        if (!trimmedValue.includes('://')) {
            return trimmedValue;
        }

        try {
            const url = new URL(trimmedValue);
            const tokenFromQuery = url.searchParams.get('token');

            if (tokenFromQuery) {
                return tokenFromQuery.trim();
            }

            const pathSegments = url.pathname.split('/').filter(Boolean);
            return pathSegments[pathSegments.length - 1]?.trim() ?? trimmedValue;
        }
        catch {
            return trimmedValue;
        }
    }

    function handleBarcodeScanned({data}: BarcodeScanningResult): void {
        const parsedToken = extractQrToken(data);

        setScanned(true);
        setScannedValue(data);
        setQrToken(parsedToken);
        setError(parsedToken ? null : 'Scanned QR code does not contain a valid session token.');
        setSuccessMessage(null);
    }

    function handleBack(): void {
        navigation.goBack();
    }

    function handleScanAgain(): void {
        setScanned(false);
        setScannedValue('');
        setQrToken('');
        setPassword('');
        setError(null);
        setSuccessMessage(null);
    }

    async function handleAuthenticateQr(): Promise<void> {
        const trimmedUsername = username?.trim() ?? '';
        const trimmedPassword = password.trim();
        const trimmedToken = qrToken.trim();

        if (!trimmedUsername) {
            setError('No saved username found. Log in again before using QR connect.');
            return;
        }

        if (!trimmedToken) {
            setError('Scan a valid QR session token first.');
            return;
        }

        if (!trimmedPassword) {
            setError('Password is required to authenticate the QR session.');
            return;
        }

        setIsSubmitting(true);
        setError(null);
        setSuccessMessage(null);

        const result = await qrAuthenticate({
            token: trimmedToken,
            username: trimmedUsername,
            password: trimmedPassword,
        });

        setIsSubmitting(false);

        if (!result.ok) {
            setError(result.error.message);
            return;
        }

        setSuccessMessage(result.value.message);
        setPassword('');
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
                        onBarcodeScanned={scanned ? undefined : handleBarcodeScanned}
                    />

                    <View style={styles.overlay}>
                        <Text style={styles.overlayTitle}>Scan QR Code</Text>
                        <Text style={styles.overlayHint}>
                            Point the camera at the tablet QR session token.
                        </Text>

                        {scannedValue ? (
                            <Text style={styles.resultText}>Result: {scannedValue}</Text>
                        ) : (
                            <Text style={styles.resultPlaceholder}>Waiting for QR code...</Text>
                        )}

                        {scanned ? (
                            <View style={styles.formContainer}>
                                <Text style={styles.formLabel}>
                                    User: <Text style={styles.formValue}>{username ?? 'Not logged in'}</Text>
                                </Text>
                                <Text style={styles.formLabel}>Confirm your password to authenticate this session.</Text>
                                <TextInput
                                    value={password}
                                    onChangeText={setPassword}
                                    placeholder="Password"
                                    placeholderTextColor="#6b7280"
                                    secureTextEntry
                                    autoCapitalize="none"
                                    autoCorrect={false}
                                    style={styles.passwordInput}
                                />
                                {qrToken ? <Text style={styles.tokenText}>Session token: {qrToken}</Text> : null}
                                {error ? <Text style={styles.errorText}>{error}</Text> : null}
                                {successMessage ? <Text style={styles.successText}>{successMessage}</Text> : null}
                                <CustomButton
                                    onPress={() => {
                                        void handleAuthenticateQr();
                                    }}
                                    textColor="#ffffff"
                                >
                                    {isSubmitting ? 'Authenticating...' : 'Authenticate Session'}
                                </CustomButton>
                            </View>
                        ) : null}

                        <View style={styles.actions}>
                            {scanned ? (
                                <CustomButton onPress={handleScanAgain}>Scan Again</CustomButton>
                            ) : (
                                <View />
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
    resultText: {
        color: '#ffffff',
        fontSize: 14,
        lineHeight: 20,
    },
    resultPlaceholder: {
        color: '#d0d7e2',
        fontSize: 14,
        lineHeight: 20,
    },
    formContainer: {
        gap: 10,
        marginTop: 4,
    },
    formLabel: {
        color: '#ffffff',
        fontSize: 13,
        lineHeight: 18,
    },
    formValue: {
        fontWeight: '700',
    },
    passwordInput: {
        minHeight: 44,
        borderRadius: 12,
        backgroundColor: '#ffffff',
        paddingHorizontal: 14,
        color: '#111111',
        fontSize: 15,
    },
    tokenText: {
        color: '#cbd5e1',
        fontSize: 12,
        lineHeight: 18,
    },
    errorText: {
        color: '#fca5a5',
        fontSize: 13,
        lineHeight: 18,
    },
    successText: {
        color: '#86efac',
        fontSize: 13,
        lineHeight: 18,
    },
    actions: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        minHeight: 42,
    },
});
