import { useEffect, useState } from "react";
import { StyleSheet, Text, TextInput, View } from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import CustomButton from "../components/CustomButton";

function CameraScreen({ onBackPress }) {
    const [permission, requestPermission] = useCameraPermissions();
    const [scanned, setScanned] = useState(false);
    const [scannedValue, setScannedValue] = useState('');
    const [didAutoRequest, setDidAutoRequest] = useState(false);
    const [manualToken, setManualToken] = useState('');
    const [manualStatus, setManualStatus] = useState('');

    useEffect(() => {
        if (!permission || permission.granted || didAutoRequest) return;
        if (permission.canAskAgain) {
            setDidAutoRequest(true);
            requestPermission();
        }
    }, [permission, didAutoRequest, requestPermission]);

    async function authenticateToken(token) {
        try {
            await fetch('http://localhost:5218/api/auth/qr-authenticate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ token }),
            });
        } catch {
            // Silently ignore — the QR session will expire on its own
        }
    }

    async function onBarcodeScanned({ data }) {
        setScanned(true);
        setScannedValue(data);
        await authenticateToken(data);
    }

    async function onManualSubmit() {
        if (!manualToken.trim()) return;
        setManualStatus('Sending...');
        try {
            const res = await fetch('http://localhost:5218/api/auth/qr-authenticate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ token: manualToken.trim() }),
            });
            setManualStatus(res.ok ? 'Authenticated!' : 'Invalid or expired token.');
        } catch {
            setManualStatus('Could not reach the server.');
        }
    }

    if (!permission) {
        return (
            <View style={styles.centered}>
                <Text>Loading camera...</Text>
            </View>
        );
    }

    if (!permission.granted) {
        return (
            <View style={styles.container}>
                <View style={[styles.cameraCard, styles.centered]}>
                    <Text style={styles.permissionText}>Camera permission is required to scan QR codes.</Text>
                    {permission.canAskAgain ? (
                        <CustomButton textColor="#fff" onPress={requestPermission}>Allow Camera</CustomButton>
                    ) : (
                        <Text style={styles.permissionHelpText}>Permission denied. Enable camera in system settings.</Text>
                    )}
                    <CustomButton border={false} color="transparent" onPress={onBackPress}>Back</CustomButton>
                </View>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <View style={styles.cameraCard}>
                <CameraView
                    style={StyleSheet.absoluteFill}
                    facing="back"
                    barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
                    onBarcodeScanned={scanned ? undefined : onBarcodeScanned}
                />

                <View style={styles.overlay}>
                    <Text style={styles.overlayTitle}>Scan QR Code</Text>
                    {scannedValue ? <Text style={styles.resultText}>Result: {scannedValue}</Text> : null}
                    <View style={styles.actions}>
                        {scanned ? <CustomButton onPress={() => {
                            setScanned(false);
                            setScannedValue('');
                        }}>Scan Again</CustomButton> : null}
                        <CustomButton border={false} color="transparent" textColor="#fff" onPress={onBackPress}>Back</CustomButton>
                    </View>
                </View>
            </View>

            <View style={styles.manualBox}>
                <Text style={styles.manualLabel}>[dev] Paste token manually</Text>
                <TextInput
                    style={styles.manualInput}
                    placeholder="Paste QR token here"
                    placeholderTextColor="#888"
                    value={manualToken}
                    onChangeText={setManualToken}
                    autoCapitalize="none"
                />
                <CustomButton onPress={onManualSubmit}>Submit</CustomButton>
                {manualStatus ? <Text style={styles.manualStatus}>{manualStatus}</Text> : null}
            </View>
        </View>
    );
}

export default CameraScreen;

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    cameraCard: {
        flex: 1,
        marginHorizontal: 30,
        marginVertical: 90,
        borderRadius: 20,
        overflow: 'hidden',
        backgroundColor: '#000',
    },
    centered: {
        justifyContent: 'center',
        alignItems: 'center',
        gap: 12,
        paddingHorizontal: 20,
    },
    permissionText: {
        textAlign: 'center',
        color: '#fff',
    },
    permissionHelpText: {
        textAlign: 'center',
        color: '#fff',
    },
    overlay: {
        position: 'absolute',
        left: 16,
        right: 16,
        bottom: 24,
        backgroundColor: '#000',
        borderRadius: 16,
        padding: 12,
        gap: 8,
    },
    overlayTitle: {
        color: '#fff',
        fontSize: 18,
        fontWeight: '700',
        textAlign: 'center',
    },
    resultText: {
        color: '#fff',
        fontSize: 14,
    },
    actions: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    manualBox: {
        marginHorizontal: 30,
        marginBottom: 24,
        gap: 8,
        alignItems: 'center',
    },
    manualLabel: {
        color: '#aaa',
        fontSize: 12,
    },
    manualInput: {
        width: '100%',
        backgroundColor: '#1a1a1a',
        color: '#fff',
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 8,
        fontSize: 13,
        borderWidth: 1,
        borderColor: '#444',
    },
    manualStatus: {
        color: '#fff',
        fontSize: 13,
    },
});
