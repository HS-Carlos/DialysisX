import React from 'react';
import {fireEvent, render, screen, waitFor} from '@testing-library/react-native';
import {failure, success} from '../../src/api/models/Result';
import {LoginScreen} from '../../src/screens/LoginScreen';
import {SignUpScreen} from '../../src/screens/signupScreen';
import {createMockNavigation} from '../mocks/mockNavigation';

const loginRoute = {key: 'Login', name: 'Login'} as never;

jest.mock('../../src/useCases/auth/authUseCases', () => ({
  loginUseCase: jest.fn(),
  signupUseCase: jest.fn(),
}));

const authUseCases = jest.requireMock('../../src/useCases/auth/authUseCases');

describe('LoginScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('shows validation error when fields are empty', () => {
    render(<LoginScreen navigation={createMockNavigation() as never} route={loginRoute} onLoginSuccess={jest.fn()} />);

    fireEvent.press(screen.getByText('Login'));

    expect(screen.getByText('Username and password are required.')).toBeTruthy();
  });

  it('calls login use case with trimmed username', async () => {
    authUseCases.loginUseCase.mockResolvedValue(success({accessToken: 'access', refreshToken: 'refresh'}));
    const onLoginSuccess = jest.fn();
    render(<LoginScreen navigation={createMockNavigation() as never} route={loginRoute} onLoginSuccess={onLoginSuccess} />);

    fireEvent.changeText(screen.getByPlaceholderText('Username'), '  testuser  ');
    fireEvent.changeText(screen.getByPlaceholderText('Password'), 'Password123');
    fireEvent.press(screen.getByText('Login'));

    await waitFor(() => expect(authUseCases.loginUseCase).toHaveBeenCalledWith({
      username: 'testuser',
      password: 'Password123',
    }));
  });

  it('calls onLoginSuccess after successful login', async () => {
    authUseCases.loginUseCase.mockResolvedValue(success({accessToken: 'access', refreshToken: 'refresh'}));
    const onLoginSuccess = jest.fn();
    render(<LoginScreen navigation={createMockNavigation() as never} route={loginRoute} onLoginSuccess={onLoginSuccess} />);

    fireEvent.changeText(screen.getByPlaceholderText('Username'), 'testuser');
    fireEvent.changeText(screen.getByPlaceholderText('Password'), 'Password123');
    fireEvent.press(screen.getByText('Login'));

    await waitFor(() => expect(onLoginSuccess).toHaveBeenCalledWith('testuser'));
  });

  it('shows login error from use case', async () => {
    authUseCases.loginUseCase.mockResolvedValue(failure({type: 'unauthenticated', message: 'Invalid username or password.'}));
    render(<LoginScreen navigation={createMockNavigation() as never} route={loginRoute} onLoginSuccess={jest.fn()} />);

    fireEvent.changeText(screen.getByPlaceholderText('Username'), 'testuser');
    fireEvent.changeText(screen.getByPlaceholderText('Password'), 'bad');
    fireEvent.press(screen.getByText('Login'));

    expect(await screen.findByText('Invalid username or password.')).toBeTruthy();
  });

  it('navigates to Signup when sign up is pressed', () => {
    const navigation = createMockNavigation();
    render(<LoginScreen navigation={navigation as never} route={loginRoute} onLoginSuccess={jest.fn()} />);

    fireEvent.press(screen.getByText('Sign up'));

    expect(navigation.navigate).toHaveBeenCalledWith('Signup');
  });
});

describe('SignUpScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  function renderSignup() {
    const navigation = createMockNavigation();
    render(<SignUpScreen navigation={navigation as never} route={{} as never} />);
    return navigation;
  }

  it('requires all fields', () => {
    renderSignup();

    fireEvent.press(screen.getByText('Create'));

    expect(screen.getByText('Username, email, password and phone number are required.')).toBeTruthy();
  });

  it('validates username length', () => {
    renderSignup();

    fireEvent.changeText(screen.getByPlaceholderText('Username'), 'ab');
    fireEvent.changeText(screen.getByPlaceholderText('Email'), 'test@example.com');
    fireEvent.changeText(screen.getByPlaceholderText('12345678'), '12345678');
    fireEvent.changeText(screen.getByPlaceholderText('Password'), 'Password123');
    fireEvent.changeText(screen.getByPlaceholderText('Confirm password'), 'Password123');
    fireEvent.press(screen.getByText('Create'));

    expect(screen.getByText('Username must be between 3 and 20 characters.')).toBeTruthy();
  });

  it('validates email', () => {
    renderSignup();

    fireEvent.changeText(screen.getByPlaceholderText('Username'), 'testuser');
    fireEvent.changeText(screen.getByPlaceholderText('Email'), 'bad-email');
    fireEvent.changeText(screen.getByPlaceholderText('12345678'), '12345678');
    fireEvent.changeText(screen.getByPlaceholderText('Password'), 'Password123');
    fireEvent.changeText(screen.getByPlaceholderText('Confirm password'), 'Password123');
    fireEvent.press(screen.getByText('Create'));

    expect(screen.getByText('Email must be valid.')).toBeTruthy();
  });

  it('validates password length', () => {
    renderSignup();

    fireEvent.changeText(screen.getByPlaceholderText('Username'), 'testuser');
    fireEvent.changeText(screen.getByPlaceholderText('Email'), 'test@example.com');
    fireEvent.changeText(screen.getByPlaceholderText('12345678'), '12345678');
    fireEvent.changeText(screen.getByPlaceholderText('Password'), 'short');
    fireEvent.changeText(screen.getByPlaceholderText('Confirm password'), 'short');
    fireEvent.press(screen.getByText('Create'));

    expect(screen.getByText('Password must be at least 8 characters.')).toBeTruthy();
  });

  it('validates password confirmation', () => {
    renderSignup();

    fireEvent.changeText(screen.getByPlaceholderText('Username'), 'testuser');
    fireEvent.changeText(screen.getByPlaceholderText('Email'), 'test@example.com');
    fireEvent.changeText(screen.getByPlaceholderText('12345678'), '12345678');
    fireEvent.changeText(screen.getByPlaceholderText('Password'), 'Password123');
    fireEvent.changeText(screen.getByPlaceholderText('Confirm password'), 'Password124');
    fireEvent.press(screen.getByText('Create'));

    expect(screen.getByText('Passwords do not match.')).toBeTruthy();
  });

  it('submits valid signup and goes back', async () => {
    authUseCases.signupUseCase.mockResolvedValue(success({message: 'created'}));
    const navigation = renderSignup();

    fireEvent.changeText(screen.getByPlaceholderText('Username'), 'testuser');
    fireEvent.changeText(screen.getByPlaceholderText('Email'), 'test@example.com');
    fireEvent.changeText(screen.getByPlaceholderText('12345678'), '12345678');
    fireEvent.changeText(screen.getByPlaceholderText('Password'), 'Password123');
    fireEvent.changeText(screen.getByPlaceholderText('Confirm password'), 'Password123');
    fireEvent.press(screen.getByText('Create'));

    await waitFor(() => expect(authUseCases.signupUseCase).toHaveBeenCalled());
    expect(navigation.goBack).toHaveBeenCalled();
  });
});
