// App.js
import * as React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import LoginScreen from './src/auth/LoginScreen';
import SignupScreen from './src/auth/SignUpScreen';
import MainDrawerNavigator from './src/navigation/MainDrawerNavigator';

const Stack = createNativeStackNavigator();

const App = () => {
  const [isAuthenticated, setIsAuthenticated] = React.useState(false); // Simulate auth state

  // In a real app, this state would be managed via context/Redux/etc.
  const handleAuthSuccess = () => setIsAuthenticated(true); 
  const handleLogout = () => setIsAuthenticated(false); 

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {isAuthenticated ? (
          <Stack.Screen name="App" component={MainDrawerNavigator} />
        ) : (
          <>
            <Stack.Screen name="Login">
              {props => <LoginScreen {...props} onAuthSuccess={handleAuthSuccess} />}
            </Stack.Screen>
            <Stack.Screen name="Signup" component={SignupScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default App;