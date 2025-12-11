// App.js
import * as React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { AuthProvider, useAuth } from './src/contexts/AuthContext'; 
import LoginScreen from './src/auth/LoginScreen';
import SignupScreen from './src/auth/SignUpScreen';
import MainDrawerNavigator from './src/navigation/MainDrawerNavigator';

const Stack = createNativeStackNavigator();

// --- Auth Stack ---
const AuthStack = ({ signIn }) => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="Login">
      {/* Pass the signIn function from context */}
      {props => <LoginScreen {...props} onAuthSuccess={signIn} />}
    </Stack.Screen>
    <Stack.Screen name="Signup" component={SignupScreen} />
  </Stack.Navigator>
);

// --- Root Navigator (Controls the Switch) ---
const RootNavigator = () => {
  // 🛑 CRITICAL CHANGE: Get state and functions from the Auth Context
  const { user, isLoading, signIn } = useAuth(); 

  if (isLoading) {
    // Show a splash screen or loading indicator while checking persistence
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007bff" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {/* Conditional rendering based on user existence */}
        {user ? (
          // Main App is rendered if a user object exists
          <Stack.Screen name="App" component={MainDrawerNavigator} />
        ) : (
          // Auth flow is rendered if no user object exists
          <Stack.Screen name="Auth" options={{ headerShown: false }}>
             {/* Use a wrapper component to pass the signIn prop */}
            {() => <AuthStack signIn={signIn} />} 
          </Stack.Screen>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default function App() {
  return (
    // Wrap the entire app in the provider
    <AuthProvider>
      <RootNavigator />
    </AuthProvider>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});