import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { Picker } from '@react-native-picker/picker';

export const PHONE_PREFIX_OPTIONS = [
    { key: 'ad', label: 'Andorra (+376)', value: '+376' },
    { key: 'al', label: 'Albania (+355)', value: '+355' },
    { key: 'am', label: 'Armenia (+374)', value: '+374' },
    { key: 'at', label: 'Austria (+43)', value: '+43' },
    { key: 'az', label: 'Azerbaijan (+994)', value: '+994' },
    { key: 'ba', label: 'Bosnia and Herzegovina (+387)', value: '+387' },
    { key: 'be', label: 'Belgium (+32)', value: '+32' },
    { key: 'bg', label: 'Bulgaria (+359)', value: '+359' },
    { key: 'by', label: 'Belarus (+375)', value: '+375' },
    { key: 'ch', label: 'Switzerland (+41)', value: '+41' },
    { key: 'cy', label: 'Cyprus (+357)', value: '+357' },
    { key: 'cz', label: 'Czechia (+420)', value: '+420' },
    { key: 'de', label: 'Germany (+49)', value: '+49' },
    { key: 'dk', label: 'Denmark (+45)', value: '+45' },
    { key: 'ee', label: 'Estonia (+372)', value: '+372' },
    { key: 'es', label: 'Spain (+34)', value: '+34' },
    { key: 'fi', label: 'Finland (+358)', value: '+358' },
    { key: 'fr', label: 'France (+33)', value: '+33' },
    { key: 'gb', label: 'United Kingdom (+44)', value: '+44' },
    { key: 'ge', label: 'Georgia (+995)', value: '+995' },
    { key: 'gr', label: 'Greece (+30)', value: '+30' },
    { key: 'hr', label: 'Croatia (+385)', value: '+385' },
    { key: 'hu', label: 'Hungary (+36)', value: '+36' },
    { key: 'ie', label: 'Ireland (+353)', value: '+353' },
    { key: 'is', label: 'Iceland (+354)', value: '+354' },
    { key: 'it', label: 'Italy (+39)', value: '+39' },
    { key: 'li', label: 'Liechtenstein (+423)', value: '+423' },
    { key: 'lt', label: 'Lithuania (+370)', value: '+370' },
    { key: 'lu', label: 'Luxembourg (+352)', value: '+352' },
    { key: 'lv', label: 'Latvia (+371)', value: '+371' },
    { key: 'mc', label: 'Monaco (+377)', value: '+377' },
    { key: 'md', label: 'Moldova (+373)', value: '+373' },
    { key: 'me', label: 'Montenegro (+382)', value: '+382' },
    { key: 'mk', label: 'North Macedonia (+389)', value: '+389' },
    { key: 'mt', label: 'Malta (+356)', value: '+356' },
    { key: 'nl', label: 'Netherlands (+31)', value: '+31' },
    { key: 'no', label: 'Norway (+47)', value: '+47' },
    { key: 'pl', label: 'Poland (+48)', value: '+48' },
    { key: 'pt', label: 'Portugal (+351)', value: '+351' },
    { key: 'ro', label: 'Romania (+40)', value: '+40' },
    { key: 'rs', label: 'Serbia (+381)', value: '+381' },
    { key: 'ru', label: 'Russia (+7)', value: '+7' },
    { key: 'se', label: 'Sweden (+46)', value: '+46' },
    { key: 'si', label: 'Slovenia (+386)', value: '+386' },
    { key: 'sk', label: 'Slovakia (+421)', value: '+421' },
    { key: 'sm', label: 'San Marino (+378)', value: '+378' },
    { key: 'tr', label: 'Turkey (+90)', value: '+90' },
    { key: 'ua', label: 'Ukraine (+380)', value: '+380' },
    { key: 'va', label: 'Vatican City (+379)', value: '+379' },
    { key: 'xk', label: 'Kosovo (+383)', value: '+383' },
];

function PrefixPickerModal({ visible, value, options, onValueChange, onClose }) {
    return (
        <Modal
            visible={visible}
            transparent
            animationType="fade"
            onRequestClose={onClose}
        >
            <View style={styles.backdrop}>
                <View style={styles.sheet}>
                    <View style={styles.topRow}>
                        <Pressable onPress={onClose}>
                            <Text style={styles.done}>Done</Text>
                        </Pressable>
                    </View>
                    <Picker
                        selectedValue={value}
                        onValueChange={onValueChange}
                        style={styles.picker}
                        itemStyle={styles.pickerItem}
                    >
                        {options.map((item) => (
                            <Picker.Item key={item.key} label={item.label} value={item.value} />
                        ))}
                    </Picker>
                </View>
            </View>
        </Modal>
    );
}

export default PrefixPickerModal;

const styles = StyleSheet.create({
    backdrop: {
        flex: 1,
        justifyContent: 'flex-end',
        backgroundColor: 'rgba(0,0,0,0.35)',
    },
    sheet: {
        backgroundColor: '#fff',
    },
    topRow: {
        alignItems: 'flex-end',
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderBottomWidth: 1,
        borderBottomColor: '#e6e6e6',
    },
    done: {
        color: '#2a5fd5',
        fontSize: 17,
        fontWeight: '600',
    },
    picker: {
        height: 220,
    },
    pickerItem: {
        color: '#111',
        fontSize: 16,
    },
});
