import {Platform, Pressable, StyleSheet, Text, TextInput, View} from "react-native";
import {useState} from "react";
import {SignupScreenProps} from "./screenTypes";
import {CustomLoginButton} from "../components/customButtons/CustomLoginButton";
import {CustomSignupButton} from "../components/customButtons/CustomSignupButton";
import {Background} from "../components/Background";
import {PHONE_PREFIX_OPTIONS, PrefixPickerModal} from "../components/PrefixPickerModal";
import {Picker} from "@react-native-picker/picker";
import {signupUseCase} from '../useCases/auth/authUseCases';

export function SignUpScreen({navigation}: SignupScreenProps) {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [email, setEmail] = useState('');
    const [passwordConfirm, setPasswordConfirm] = useState('');
    const [prefix, setPrefix] = useState('+45');
    const [phoneNumber, setPhoneNumber] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [isPrefixPickerOpen, setIsPrefixPickerOpen] = useState(false);

    async function handleSignup() {
        const trimmedUsername = username.trim();
        const trimmedEmail = email.trim();
        const trimmedPhoneNumber = phoneNumber.trim();
        const fullPhoneNumber = `${prefix}${trimmedPhoneNumber}`;

        if (!trimmedUsername || !trimmedEmail || !password || !trimmedPhoneNumber) {
            setError('Username, email, password and phone number are required.');
            return;
        }

        if (trimmedUsername.length < 3 || trimmedUsername.length > 20) {
            setError('Username must be between 3 and 20 characters.');
            return;
        }

        if (!isValidEmail(trimmedEmail)) {
            setError('Email must be valid.');
            return;
        }

        if (password.length < 8) {
            setError('Password must be at least 8 characters.');
            return;
        }

        if (password !== passwordConfirm) {
            setError('Passwords do not match.');
            return;
        }

        if (!isValidPhoneNumber(fullPhoneNumber)) {
            setError('Phone number must be valid.');
            return;
        }

        setIsLoading(true);
        setError(null);

        const result = await signupUseCase({
            username: trimmedUsername,
            email: trimmedEmail,
            password,
            phoneNumber: fullPhoneNumber,
        });

        setIsLoading(false);

        if (!result.ok) {
            setError(result.error.message);
            return;
        }

        navigation.goBack();
    }

    function isValidEmail(value: string): boolean {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
    }

    function isValidPhoneNumber(value: string): boolean {
        return /^\+\d{6,15}$/.test(value);
    }

    function applyPhoneNumber(value: string): void {
        const trimmedValue = value.trim();
        const matchedPrefix = PHONE_PREFIX_OPTIONS.find((option) => trimmedValue.startsWith(option.value));

        if (!matchedPrefix) {
            setPhoneNumber(trimmedValue);
            return;
        }

        setPrefix(matchedPrefix.value);
        setPhoneNumber(trimmedValue.slice(matchedPrefix.value.length).trim());
    }

    function onBackNavigation() {
        navigation.goBack();
    }

    return (
        <Background>
            <View style={styles.container}>
                <Text style={styles.title}>DialysisX</Text>
                <View style={styles.innerContainer}>
                    <Text style={styles.loginLabel}>Create an account :</Text>
                    <TextInput
                        value={username}
                        onChangeText={setUsername}
                        placeholder="Username"
                        autoCapitalize="none"
                        autoCorrect={false}
                        style={styles.input}
                        maxLength={20}
                    />

                    <TextInput
                        value={email}
                        onChangeText={setEmail}
                        placeholder="Email"
                        keyboardType="email-address"
                        textContentType="emailAddress"
                        autoCapitalize="none"
                        autoCorrect={false}
                        style={styles.input}
                    />
                    <View style={{flexDirection: 'row', gap: 5, alignItems: 'center'}}>
                        {Platform.OS === 'ios' ? (
                            <Pressable style={styles.iosPrefixButton} onPress={() => setIsPrefixPickerOpen(true)}>
                                <Text style={styles.iosPrefixText}>{prefix}</Text>
                            </Pressable>
                        ) : (
                            <View style={styles.pickerContainer}>
                                <Picker
                                    selectedValue={prefix}
                                    onValueChange={(value) => setPrefix(String(value))}
                                    mode="dropdown"
                                    style={styles.picker}
                                    itemStyle={styles.pickerItem}
                                    dropdownIconColor="#111"
                                    prompt="Select prefix"
                                >
                                    {PHONE_PREFIX_OPTIONS.map((item) => (
                                        <Picker.Item key={item.key} label={item.label} value={item.value} />
                                    ))}
                                </Picker>
                            </View>
                        )}

                        <TextInput
                            style={styles.phoneInput}
                            maxLength={12}
                            keyboardType="number-pad"
                            autoCorrect={false}
                            autoCapitalize="none"
                            placeholder="12345678"
                            value={phoneNumber}
                            onChangeText={applyPhoneNumber}
                        />
                    </View>

                    <TextInput
                        value={password}
                        onChangeText={setPassword}
                        placeholder="Password"
                        secureTextEntry
                        textContentType="newPassword"
                        autoCapitalize="none"
                        autoCorrect={false}
                        style={styles.input}
                    />

                    <TextInput
                        value={passwordConfirm}
                        onChangeText={setPasswordConfirm}
                        placeholder="Confirm password"
                        secureTextEntry
                        textContentType="newPassword"
                        autoCapitalize="none"
                        autoCorrect={false}
                        style={styles.input}
                    />

                    {error && <Text style={styles.errorText}>{error}</Text>}

                    <CustomLoginButton disabled={isLoading} title="Create" onPress={handleSignup} />
                    <CustomSignupButton onPress={onBackNavigation} text={'Back'}/>

                    {isLoading ? <Text style={styles.loadingText}>Creating account...</Text> : null}
                </View>
            </View>
            <PrefixPickerModal
                visible={isPrefixPickerOpen}
                value={prefix}
                options={PHONE_PREFIX_OPTIONS}
                onValueChange={setPrefix}
                onClose={() => setIsPrefixPickerOpen(false)}
            />
        </Background>
    );
}

const styles = StyleSheet.create({
    numberInput: {
        fontSize: 20,
        fontWeight: '300',
    },
    container: {
        flex: 1,
        alignItems: 'center',
        marginTop: 100,
        flexDirection: 'column',
        gap: 35,
    },
    title: {
        fontSize: 40,
        fontWeight: 'bold',
    },
    innerContainer: {
        alignItems: 'center',
        flexDirection: 'column',
        gap: 10,
        width: '82%',
    },
    input: {
        height: 48,
        borderWidth: 1,
        borderColor: '#ffffff',
        borderRadius: 8,
        paddingHorizontal: 14,
        backgroundColor: '#ffffff',
        fontSize: 16,
        opacity: 0.75,
        width: '100%',
    },
    phoneInput: {
        height: 48,
        borderWidth: 1,
        borderColor: '#ffffff',
        borderRadius: 8,
        paddingHorizontal: 14,
        backgroundColor: '#ffffff',
        fontSize: 16,
        opacity: 0.75,
        width: '76%',
    },
    loginLabel: {
        fontSize: 20,
        fontWeight: '600',
    },
    errorText: {
        color: '#b00020',
        fontSize: 14,
        fontWeight: '600',
        textAlign: 'center',
    },
    loadingText: {
        fontSize: 14,
        fontWeight: '600',
    },
    pickerContainer: {
        borderWidth: 1,
        borderColor: '#c9c9c9',
        borderRadius: 8,
        width: 96,
        height: 38,
        backgroundColor: '#fff',
        justifyContent: 'center',
    },
    picker: {
        height: 38,
        width: '100%',
        color: '#111',
        backgroundColor: '#fff',
    },
    pickerItem: {
        color: '#111',
        fontSize: 14,
    },
    iosPrefixButton: {
        width: 72,
        height: 38,
        borderWidth: 1,
        borderColor: '#c9c9c9',
        borderRadius: 8,
        backgroundColor: '#fff',
        justifyContent: 'center',
        alignItems: 'center',
    },
    iosPrefixText: {
        fontSize: 14,
        color: '#111',
    },
});
