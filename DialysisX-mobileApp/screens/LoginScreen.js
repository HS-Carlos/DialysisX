import { StyleSheet, Text, TextInput, View, Button } from 'react-native';
import { useState } from "react";
import CustomButton from "../components/CustomLoginButton";
import HidePasswordButton from "../components/HidePasswordButton";


function LoginScreen({ onPress}) {

    return (
    <View style={styles.container}>
        <Text style={styles.title}>DialysisX</Text>
        <View style={styles.innerContainer}>
            <Text style={styles.login}>Login with MitID:</Text>
            <CustomButton onPress={onPress} />
        </View>
    </View>
  );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        alignItems: 'center',
        marginTop: 100,
        flexDirection: 'column',
        gap: 35,
    },

    login: {
        fontSize: 20,
        fontWeight: '600',
    },
    title: {
        fontSize: 40,
        fontWeight: 'bold'
    },
    innerContainer: {
        alignItems: 'center',
        flexDirection: 'column',
        gap: 5,
    },

});

export default LoginScreen;
