import 'react-native-gesture-handler/jestSetup';

jest.mock('@expo/vector-icons/AntDesign', () => {
  const React = require('react');
  const {Text} = require('react-native');
  return function MockAntDesign(props: {name?: string}) {
    return React.createElement(Text, null, props.name ?? 'icon');
  };
});

jest.mock('@expo/vector-icons/Ionicons', () => {
  const React = require('react');
  const {Text} = require('react-native');
  return function MockIonicons(props: {name?: string}) {
    return React.createElement(Text, null, props.name ?? 'icon');
  };
});

jest.mock('expo-linear-gradient', () => {
  const React = require('react');
  const {View} = require('react-native');
  return {
    LinearGradient: ({children, ...props}: {children?: React.ReactNode}) =>
      React.createElement(View, props, children),
  };
});

const mockSecureStore = new Map<string, string>();

jest.mock('expo-secure-store', () => ({
  getItemAsync: jest.fn((key: string) => Promise.resolve(mockSecureStore.get(key) ?? null)),
  setItemAsync: jest.fn((key: string, value: string) => {
    mockSecureStore.set(key, value);
    return Promise.resolve();
  }),
  deleteItemAsync: jest.fn((key: string) => {
    mockSecureStore.delete(key);
    return Promise.resolve();
  }),
}));

jest.mock('expo-camera', () => ({
  CameraView: 'CameraView',
  useCameraPermissions: jest.fn(() => [{granted: true}, jest.fn()]),
}));

jest.mock('@microsoft/signalr', () => {
  const connection = {
    start: jest.fn(() => Promise.resolve()),
    stop: jest.fn(() => Promise.resolve()),
    invoke: jest.fn(() => Promise.resolve()),
    onreconnected: jest.fn(),
    onreconnecting: jest.fn(),
    onclose: jest.fn(),
    state: 'Connected',
  };

  const builder: {
    withUrl: jest.Mock;
    withAutomaticReconnect: jest.Mock;
    build: jest.Mock;
  } = {
    withUrl: jest.fn(),
    withAutomaticReconnect: jest.fn(),
    build: jest.fn(() => connection),
  };

  builder.withUrl.mockReturnValue(builder);
  builder.withAutomaticReconnect.mockReturnValue(builder);

  return {
    HubConnectionBuilder: jest.fn(() => builder),
    HttpTransportType: {WebSockets: 1},
    HubConnectionState: {
      Connected: 'Connected',
      Disconnected: 'Disconnected',
    },
    __mockConnection: connection,
    __mockBuilder: builder,
  };
});

beforeEach(() => {
  mockSecureStore.clear();
});
