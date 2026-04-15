import {Navigator} from "./src/navigation/Navigator";
import {StatusBar} from "react-native";

export default function App() {
  return (
    <>
        <Navigator/>
        <StatusBar barStyle="default" />
    </>
  );
}


