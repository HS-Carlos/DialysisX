import {Navigator} from "./src/navigation/Navigator";
import {StatusBar} from "react-native";
import {LoginScreen} from "./src/screens/LoginScreen";
import {NavigationContainer} from "@react-navigation/native";

export default function App() {
  return (
    <>
        <Navigator/>
        <StatusBar barStyle="default" />
    </>
  );
}


