// src/screens/Auth/LoginScreen.tsx
import React, { useState } from 'react';
import { 
  View, Text, TextInput, TouchableOpacity, StyleSheet, 
  SafeAreaView, KeyboardAvoidingView, Platform, Alert 
} from 'react-native';

const MAIL_API_URL = 'https://aura-haustorial-elayne.ngrok-free.dev/device/mail/';

const LoginScreen = ({ navigation, onAuthSuccess }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  // Fetch credentials from API
  const fetchMailCredentials = async () => {
    try {
      const response = await fetch(MAIL_API_URL);
      const data = await response.json();
      
      // API returns an array, get the first item
      if (Array.isArray(data) && data.length > 0) {
        return data[0]; // { username, password, IMAP_server, SMTP_server }
      }
      
      return data; // In case API format changes to return object directly
    } catch (error) {
      console.error('Error fetching mail credentials:', error);
      return null;
    }
  };

  // Send test email using backend API
  const sendTestEmail = async (credentials) => {
    try {
      const response = await fetch(MAIL_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          to: credentials.username, // send test email to self
          subject: 'Login Test Email',
          body: '<h1>Login Successful!</h1><p>This is a test email sent from ZohoClone Mail app.</p>',
          from: credentials.username,
        }),
      });

      if (!response.ok) {
        throw new Error(`Email API error: ${response.status}`);
      }

      const result = await response.json();
      console.log('Test email sent successfully:', result);
      return result;
    } catch (error) {
      console.error('Failed to send test email:', error);
      // Don't throw - we don't want email failure to block login
      return null;
    }
  };

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please enter email and password.');
      return;
    }

    setLoading(true);

    try {
      const credentials = await fetchMailCredentials();
      if (!credentials) {
        Alert.alert('Error', 'Failed to fetch mail credentials.');
        setLoading(false);
        return;
      }

      // Debug: Log the credentials to see what we're comparing
      console.log('API Credentials:', credentials);
      console.log('Input Email:', email.trim());
      console.log('Input Password:', password);
      console.log('API Username:', credentials.username);
      console.log('API Password:', credentials.password);

      // Check if user input matches API credentials (trim whitespace)
      const emailMatch = email.trim().toLowerCase() === credentials.username.toLowerCase();
      const passwordMatch = password === credentials.password;

      console.log('Email Match:', emailMatch);
      console.log('Password Match:', passwordMatch);

      if (emailMatch && passwordMatch) {
        Alert.alert('Success', 'Logged in successfully!');
        
        // Optional: send test email (non-blocking)
        sendTestEmail(credentials);

        onAuthSuccess(); // navigate to mailbox screen
      } else {
        Alert.alert(
          'Error', 
          `Invalid email or password.\nEmail match: ${emailMatch}\nPassword match: ${passwordMatch}`
        );
      }
    } catch (error) {
      console.error('Login error:', error);
      Alert.alert('Error', 'An error occurred during login. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView 
        style={styles.container} 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <Text style={styles.title}>ZohoClone Mail</Text>
        <Text style={styles.subtitle}>Sign in to continue</Text>

        <TextInput
          style={styles.input}
          placeholder="Email"
          placeholderTextColor="#999"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
        />
        <TextInput
          style={styles.input}
          placeholder="Password"
          placeholderTextColor="#999"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />

        <TouchableOpacity 
          style={[styles.loginButton, loading && {opacity: 0.6}]} 
          onPress={handleLogin}
          disabled={loading}
        >
          <Text style={styles.buttonText}>{loading ? 'Logging in...' : 'Login'}</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.switchButton}
          onPress={() => navigation.navigate('Signup')}
        >
          <Text style={styles.switchText}>
            Don't have an account? <Text style={styles.linkText}>Sign up</Text>
          </Text>
        </TouchableOpacity>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#fff' },
  container: { flex: 1, justifyContent: 'center', padding: 24 },
  title: { fontSize: 32, fontWeight: '700', color: '#007bff', marginBottom: 8, textAlign: 'center' },
  subtitle: { fontSize: 16, color: '#666', marginBottom: 40, textAlign: 'center' },
  input: { 
    height: 50, 
    borderColor: '#ddd', 
    borderWidth: 1, 
    borderRadius: 8, 
    paddingHorizontal: 15, 
    marginBottom: 15, 
    fontSize: 16, 
    color: '#000' 
  },
  loginButton: { 
    backgroundColor: '#007bff', 
    padding: 15, 
    borderRadius: 8, 
    alignItems: 'center', 
    marginTop: 10 
  },
  buttonText: { color: '#fff', fontSize: 18, fontWeight: '600' },
  switchButton: { marginTop: 20, padding: 10, alignSelf: 'center' },
  switchText: { fontSize: 14, color: '#666' },
  linkText: { color: '#007bff', fontWeight: '600' }
});

export default LoginScreen;