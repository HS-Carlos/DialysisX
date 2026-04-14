import { Text, StyleSheet, View, SafeAreaView } from 'react-native';
import CustomButton from "../components/CustomButton";
import AntDesign from '@expo/vector-icons/AntDesign';

function LeaderboardScreen({ onBackPress }) {
    return (
        <SafeAreaView style={styles.container}>
            <Text style={styles.title}>Leaderboard:</Text>
            <CustomButton border={false} onPress={onBackPress} color={'transparent'}>
                <AntDesign name="rollback" size={24} color="black" />
            </CustomButton>
        </SafeAreaView>
    );
}

export default LeaderboardScreen;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'space-around',
        alignItems: 'center',
        flexDirection: 'row',
    },
    title: {
        fontSize: 28,
        fontWeight: '700',
    }
})
