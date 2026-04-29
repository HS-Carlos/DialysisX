import {useEffect, useState} from 'react';
import {Platform, Pressable, SafeAreaView, StyleSheet, Text, TextInput, View} from 'react-native';
import {Picker} from '@react-native-picker/picker';
import AntDesign from '@expo/vector-icons/AntDesign';
import {useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {Background} from '../components/Background';
import {CustomButton} from '../components/customButtons/CustomButton';
import {PrefixPickerModal, PHONE_PREFIX_OPTIONS} from '../components/PrefixPickerModal';
import {secureAuthStore} from '../api/apiClient/apiClients';
import {NavigationParamList} from '../navigation/NavigationParamList';

type ProfileNavigation = NativeStackNavigationProp<NavigationParamList, 'Profile'>;

export function ProfileScreen() {
    const navigation = useNavigation<ProfileNavigation>();
    const [username, setUsername] = useState('Patient');
    const [prefix, setPrefix] = useState('+45');
    const [phoneNumber, setPhoneNumber] = useState('');
    const [isPrefixPickerOpen, setIsPrefixPickerOpen] = useState(false);

    useEffect(() => {
        let isMounted = true;

        async function loadProfile(): Promise<void> {
            const storedUsername = await secureAuthStore.getUsernameAsync();

            if (isMounted && storedUsername) {
                setUsername(storedUsername);
            }
        }

        void loadProfile();

        return () => {
            isMounted = false;
        };
    }, []);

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
                            <Text style={styles.rowName}>Name:</Text>
                            <View style={styles.infoContainer}>
                                <Text style={styles.info}>{username}</Text>
                            </View>
                        </View>

                        <View style={styles.rowContainer}>
                            <Text style={styles.rowName}>Birthdate:</Text>
                            <View style={styles.infoContainer}>
                                <Text style={styles.info}>17.03.2004</Text>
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
                            <View style={styles.infoContainer}>
                                <TextInput
                                    style={styles.numberInput}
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
                    </View>

                    <View style={styles.buttonContainer}>
                        <CustomButton textColor="#fff">Save</CustomButton>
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
    title: {
        fontSize: 40,
        fontWeight: 'bold',
    },
});
