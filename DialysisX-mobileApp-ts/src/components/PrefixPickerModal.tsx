import {Modal, Pressable, StyleSheet, Text, View} from 'react-native';
import {Picker} from '@react-native-picker/picker';

export const PHONE_PREFIX_OPTIONS = [
    {key: 'dk', label: 'Denmark (+45)', value: '+45'},
    {key: 'se', label: 'Sweden (+46)', value: '+46'},
    {key: 'no', label: 'Norway (+47)', value: '+47'},
    {key: 'de', label: 'Germany (+49)', value: '+49'},
    {key: 'gb', label: 'United Kingdom (+44)', value: '+44'},
];

type PrefixOption = {
    key: string;
    label: string;
    value: string;
};

type PrefixPickerModalProps = {
    visible: boolean;
    value: string;
    options: PrefixOption[];
    onValueChange: (value: string) => void;
    onClose: () => void;
};

export function PrefixPickerModal({visible, value, options, onValueChange, onClose}: PrefixPickerModalProps) {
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
                        onValueChange={(itemValue) => onValueChange(String(itemValue))}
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
