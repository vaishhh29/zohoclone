import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  SafeAreaView, KeyboardAvoidingView, Platform, Alert, Image, ActivityIndicator
} from 'react-native';

const LOGIN_API = 'https://gemmiform-enforcedly-brittany.ngrok-free.dev/device/mail/';

// Pass onAuthSuccess (from context) instead of navigation props
const LoginScreen = ({ route, onAuthSuccess }) => { 
  const [email, setEmail] = useState(route.params?.username || '');
  const [password, setPassword] = useState('');
  const [secure, setSecure] = useState(true);
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please enter email and password.');
      return;
    }

    setLoading(true);

    try {
      const username = email.trim();
      const url = `${LOGIN_API}${encodeURIComponent(username)}/`;

      console.log("🔵 LOGIN URL:", url);

      const response = await fetch(url, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' }
      });

      if (!response.ok) {
        const err = await response.text();
        console.log("❌ Login API Error:", err);
        Alert.alert('Login failed', 'Invalid credentials or server error.');
        return;
      }

      const result = await response.json();
      console.log("✅ Login Success:", result);

      Alert.alert('Success', `Logged in as ${username}!`);

      // 🛑 CRITICAL CHANGE: Update global state instead of manual navigation
      // The root navigator will automatically switch the screen.
      onAuthSuccess?.({
        username: result.username,
        // You can pass the full credentials here if needed for API calls
        // credentials: { imap: result.IMAP_server, smtp: result.SMTP_server, password: password }
      });
      
    } catch (error) {
      console.error("❌ Login error:", error);
      Alert.alert('Error', 'Network or server error.');
    } finally {
      setLoading(false);
    }
  };
  
  // NOTE: You need the 'navigation' prop if you want to navigate to 'Signup'
  // I've kept it here, assuming the AuthStack provides it.
  // const navigation = useNavigation(); // If you need navigation for signup
  
  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <Text style={styles.title}>LOGIN</Text>
        <Text style={styles.subtitle}>Secure Login</Text>

        {/* Email */}
        <TextInput
          style={styles.input}
          placeholder="Email / Username"
          placeholderTextColor="#777"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
        />

        {/* Password */}
        <View style={styles.passwordWrapper}>
          <TextInput
            style={styles.passwordInput}
            placeholder="Password"
            placeholderTextColor="#777"
            secureTextEntry={secure}
            value={password}
            onChangeText={setPassword}
          />
          <TouchableOpacity onPress={() => setSecure(!secure)}>
            <Image
              source={require('../../assets/hide.png')}
              style={[styles.eyeIcon, !secure && { tintColor: '#007bff' }]}
            />
          </TouchableOpacity>
        </View>

        {/* Login Button */}
        <TouchableOpacity
          style={[styles.loginButton, loading && { opacity: 0.6 }]}
          onPress={handleLogin}
          disabled={loading}
        >
          {loading
            ? <ActivityIndicator color="#fff" />
            : <Text style={styles.buttonText}>Login</Text>
          }
        </TouchableOpacity>

        {/* Switch to Signup */}
        {/* You need 'navigation' prop passed to LoginScreen for this to work */}
        <TouchableOpacity
          style={styles.switchButton}
          // onPress={() => navigation.navigate('Signup')} 
        >
          <Text style={styles.switchText}>
            Don’t have an account? <Text style={styles.linkText}>Sign Up</Text>
          </Text>
        </TouchableOpacity>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#f7f9fc' },
  container: { flex: 1, justifyContent: 'center', padding: 28 },
  title: { fontSize: 34, fontWeight: '800', color: '#007bff', textAlign: 'center', marginBottom: 6 },
  subtitle: { fontSize: 17, color: '#444', textAlign: 'center', marginBottom: 35 },
  input: { height: 52, borderColor: '#ddd', borderWidth: 1, borderRadius: 10, paddingHorizontal: 16, marginBottom: 18, backgroundColor: '#fff', fontSize: 16, color: '#000' },
  passwordWrapper: { flexDirection: 'row', alignItems: 'center', borderColor: '#ddd', borderWidth: 1, borderRadius: 10, backgroundColor: '#fff', height: 52, paddingHorizontal: 12, marginBottom: 18 },
  passwordInput: { flex: 1, fontSize: 16, color: '#000', paddingHorizontal: 4 },
  eyeIcon: { width: 24, height: 24, tintColor: '#777' },
  loginButton: { backgroundColor: '#007bff', padding: 15, borderRadius: 10, alignItems: 'center', marginTop: 10, elevation: 3 },
  buttonText: { color: '#fff', fontSize: 18, fontWeight: '600' },
  switchButton: { marginTop: 25, alignSelf: 'center' },
  switchText: { fontSize: 14, color: '#555' },
  linkText: { color: '#007bff', fontWeight: '600' },
});

export default LoginScreen;