// src/screens/Auth/SignupScreen.js
import React, { useState } from 'react';
import { 
  View, Text, TextInput, TouchableOpacity, StyleSheet, 
  SafeAreaView, KeyboardAvoidingView, Platform, ActivityIndicator, Alert, Image
} from 'react-native';

const SIGNUP_API = "https://gemmiform-enforcedly-brittany.ngrok-free.dev/device/mail/";

const SignupScreen = ({ navigation }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [secure, setSecure] = useState(true); 
  const [loading, setLoading] = useState(false);

  const handleSignup = async () => {
    if (!email || !password) {
      Alert.alert("Error", "Please fill in all fields.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(SIGNUP_API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: email.trim(),
          password: password.trim(),
        }),
      });

      if (!response.ok) {
        const err = await response.text();
        console.log("Signup API Error:", err);
        Alert.alert("Signup failed", "Try again.");
        setLoading(false);
        return;
      }

      const result = await response.json();
      console.log("Signup Success:", result);

      Alert.alert("Signup Successful!", "Please log in.");
      // Pass the email to Login
      navigation.navigate("Login", { username: email.trim() });

    } catch (error) {
      console.error("Signup Error:", error);
      Alert.alert("Network error", "Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <Text style={styles.title}>Create Account</Text>
        <Text style={styles.subtitle}>Join ZohoClone Mail today</Text>

        {/* Email */}
        <TextInput
          style={styles.input}
          placeholder="Email"
          placeholderTextColor="#777"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
        />

        {/* Password Box */}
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

        {/* Signup Button */}
        <TouchableOpacity
          style={[styles.signupButton, loading && { opacity: 0.6 }]}
          onPress={handleSignup}
          disabled={loading}
        >
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Sign Up</Text>}
        </TouchableOpacity>

        {/* Switch to Login */}
        <TouchableOpacity
          style={styles.switchButton}
          onPress={() => navigation.navigate("Login")}
        >
          <Text style={styles.switchText}>
            Already have an account? <Text style={styles.linkText}>Sign in</Text>
          </Text>
        </TouchableOpacity>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#fff' },
  container: { flex: 1, justifyContent: "center", padding: 24 },
  title: { fontSize: 32, fontWeight: "700", color: "#007bff", marginBottom: 8, textAlign: "center" },
  subtitle: { fontSize: 16, color: "#666", marginBottom: 40, textAlign: "center" },
  input: { height: 52, borderColor: "#ddd", borderWidth: 1, borderRadius: 10, paddingHorizontal: 15, marginBottom: 15, fontSize: 16, backgroundColor: "#fff" },
  passwordWrapper: { flexDirection: "row", alignItems: "center", borderColor: "#ddd", borderWidth: 1, borderRadius: 10, height: 52, paddingHorizontal: 12, marginBottom: 18, backgroundColor: "#fff" },
  passwordInput: { flex: 1, fontSize: 16, color: "#000", paddingHorizontal: 5 },
  eyeIcon: { width: 24, height: 24, tintColor: "#777" },
  signupButton: { backgroundColor: "#007bff", padding: 15, borderRadius: 8, alignItems: "center", marginTop: 10 },
  buttonText: { color: "#fff", fontSize: 18, fontWeight: "600" },
  switchButton: { marginTop: 20, padding: 10, alignSelf: "center" },
  switchText: { fontSize: 14, color: "#666" },
  linkText: { color: "#007bff", fontWeight: "600" }
});

export default SignupScreen;
