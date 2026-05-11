import {useEffect, useState} from 'react';
import {Platform, Pressable, SafeAreaView, StyleSheet, Text, TextInput, View} from 'react-native';
import {Picker} from '@react-native-picker/picker';
import AntDesign from '@expo/vector-icons/AntDesign';
import {Background} from '../components/Background';
import {CustomButton} from '../components/customButtons/CustomButton';
import {PrefixPickerModal, PHONE_PREFIX_OPTIONS} from '../components/PrefixPickerModal';
import {ProfileScreenProps} from './screenTypes';
import {getProfileUseCase, updateProfileUseCase} from '../useCases/profile/profileUseCases';

export function ProfileScreen({navigation}: ProfileScreenProps) {
    const [username, setUsername] = useState('Patient');
    const [email, setEmail] = useState('');
    const [prefix, setPrefix] = useState('+45');
    const [phoneNumber, setPhoneNumber] = useState('');
    const [totalKilometers, setTotalKilometers] = useState(0);
    const [sessionsPlayed, setSessionsPlayed] = useState(0);
    const [isPrefixPickerOpen, setIsPrefixPickerOpen] = useState(false);
    const [message, setMessage] = useState('Loading profile...');
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        let isMounted = true;

        async function loadProfile(): Promise<void> {
            const result = await getProfileUseCase();

            if (!isMounted) {
                return;
            }

            if (!result.ok) {
                setMessage(result.error.message);
                return;
            }

            setUsername(result.value.username || 'Patient');
            setEmail(result.value.email);
            applyPhoneNumber(result.value.phoneNumber);
            setTotalKilometers(result.value.totalKilometers);
            setSessionsPlayed(result.value.sessionsPlayed);
            setMessage('');
        }

        void loadProfile();

        return () => {
            isMounted = false;
        };
    }, []);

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

    async function saveProfile(): Promise<void> {
        const trimmedEmail = email.trim();
        const trimmedPhoneNumber = phoneNumber.trim();
        const fullPhoneNumber = `${prefix}${trimmedPhoneNumber}`;

        if (!trimmedEmail || !trimmedPhoneNumber) {
            setMessage('Email and phone number are required.');
            return;
        }

        if (!isValidEmail(trimmedEmail)) {
            setMessage('Email must be valid.');
            return;
        }

        if (!isValidPhoneNumber(fullPhoneNumber)) {
            setMessage('Phone number must be valid.');
            return;
        }

        setIsSaving(true);
        setMessage('Saving profile...');

        const result = await updateProfileUseCase({
            email: trimmedEmail,
            phoneNumber: fullPhoneNumber,
        });

        setIsSaving(false);

        if (!result.ok) {
            setMessage(result.error.message);
            return;
        }

        await reloadProfileAfterSave();
    }

    async function reloadProfileAfterSave(): Promise<void> {
        const result = await getProfileUseCase();

        if (!result.ok) {
            setMessage('Profile saved, but refresh failed.');
            return;
        }

        setUsername(result.value.username || username);
        setEmail(result.value.email);
        applyPhoneNumber(result.value.phoneNumber);
        setTotalKilometers(result.value.totalKilometers);
        setSessionsPlayed(result.value.sessionsPlayed);
        setMessage('Profile saved.');
    }

    function isValidEmail(value: string): boolean {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
    }

    function isValidPhoneNumber(value: string): boolean {
        return /^\+\d{6,15}$/.test(value);
    }

    return (
        <Background>
            <SafeAreaView style={styles.safeArea}>
                <View style={styles.backgroundContainer}>
                    <View style={styles.topContainer}>
                        <View style={styles.top}>
                            <Text style={styles.title}>Profile:</Text>
                            <CustomButton border={false} onPress={() => navigation.goBack()} color="transparent">
                                <AntDesign name="rollback" size={24} color="black" />
                            </CustomButton>
                        </View>

                        <View style={styles.rowContainer}>
                            <Text style={styles.rowName}>Username:</Text>
                            <View style={styles.infoContainer}>
                                <Text style={styles.info}>{username}</Text>
                            </View>
                        </View>

                        <View style={styles.rowContainer}>
                            <Text style={styles.rowName}>Email:</Text>
                            <View style={styles.wideInfoContainer}>
                                <TextInput
                                    style={styles.input}
                                    keyboardType="email-address"
                                    textContentType="emailAddress"
                                    autoCorrect={false}
                                    autoCapitalize="none"
                                    placeholder="email@example.com"
                                    value={email}
                                    onChangeText={setEmail}
                                />
                            </View>
                        </View>

                        <View style={styles.rowContainer}>
                            <Text style={styles.rowName}>Phone:</Text>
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
                            <View style={styles.phoneInputContainer}>
                                <TextInput
                                    style={styles.input}
                                    maxLength={12}
                                    keyboardType="number-pad"
                                    autoCorrect={false}
                                    autoCapitalize="none"
                                    placeholder="12345678"
                                    value={phoneNumber}
                                    onChangeText={setPhoneNumber}
                                />
                            </View>
                        </View>

                        <View style={styles.rowContainer}>
                            <Text style={styles.rowName}>Total km:</Text>
                            <View style={styles.infoContainer}>
                                <Text style={styles.info}>{totalKilometers.toFixed(1)}</Text>
                            </View>
                        </View>

                        <View style={styles.rowContainer}>
                            <Text style={styles.rowName}>Sessions:</Text>
                            <View style={styles.infoContainer}>
                                <Text style={styles.info}>{sessionsPlayed}</Text>
                            </View>
                        </View>

                        {message ? <Text style={styles.message}>{message}</Text> : null}
                    </View>

                    <View style={styles.buttonContainer}>
                        <CustomButton textColor="#fff" onPress={() => void saveProfile()}>
                            {isSaving ? 'Saving...' : 'Save'}
                        </CustomButton>
                        <CustomButton border={false} onPress={() => navigation.goBack()} color="transparent">Cancel</CustomButton>
                    </View>
                </View>

                <PrefixPickerModal
                    visible={isPrefixPickerOpen}
                    value={prefix}
                    options={PHONE_PREFIX_OPTIONS}
                    onValueChange={setPrefix}
                    onClose={() => setIsPrefixPickerOpen(false)}
                />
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
    topContainer: {
        flexDirection: 'column',
        gap: 15,
    },
    top: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    buttonContainer: {
        flexDirection: 'row',
        gap: 15,
        marginTop: 'auto',
        justifyContent: 'flex-end',
        paddingTop: 16,
    },
    rowContainer: {
        flexDirection: 'row',
        gap: 10,
        alignItems: 'center',
    },
    rowName: {
        fontSize: 20,
        fontWeight: '400',
    },
    info: {
        fontSize: 20,
        fontWeight: '300',
    },
    infoContainer: {
        overflow: 'hidden',
        borderBottomWidth: 1,
        width: '34%',
        alignItems: 'center',
    },
    wideInfoContainer: {
        overflow: 'hidden',
        borderBottomWidth: 1,
        flex: 1,
    },
    phoneInputContainer: {
        overflow: 'hidden',
        borderBottomWidth: 1,
        flex: 1,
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
    numberInput: {
        fontSize: 20,
        fontWeight: '300',
    },
    input: {
        fontSize: 20,
        fontWeight: '300',
        paddingVertical: 2,
    },
    message: {
        fontSize: 14,
        fontWeight: '500',
        color: '#394150',
    },
    title: {
        fontSize: 40,
        fontWeight: 'bold',
    },
});
