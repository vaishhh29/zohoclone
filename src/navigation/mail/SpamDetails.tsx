import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useRoute } from '@react-navigation/native';


// --- UI CONSTANTS ---
const COLORS = {
    // Primary palette
    text: '#333333',
    secondaryText: '#666666',
    background: '#ffffff',
    separator: '#e0e0e0',
    
    // Spam/Warning palette
    spamRed: '#d32f2f', // Darker, more serious red
    spamWarningBg: '#fff3e0', // Light yellow/cream for a caution feel
    spamWarningBorder: '#ff9800', // Amber border
    senderHighlight: '#d32f2f', // Use the serious red for the sender
};

const SpamDetailsScreen = () => {
    const route = useRoute();
    const mail = route.params?.mail; 

    if (!mail) {
        return (
            <View style={styles.container}>
                <Text style={styles.errorText}>No email data found.</Text>
            </View>
        );
    }
    
    // Use snippet as body since static spam data doesn't have a full body
    const messageBody = mail.snippet || "No full message body available for this static spam example. In a real application, this field would contain the entire email body.";

    return (
        <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
            
            {/* Spam Warning Header (Slightly refined look) */}
            <View style={styles.warningBox}>
                <Text style={styles.warningText}>
                    <Text style={{fontWeight: 'bold'}}>CAUTION:</Text> This message was flagged as spam.
                </Text>
                <Text style={styles.warningSubText}>
                    Be extremely cautious. Do not click links, download attachments, or provide sensitive information.
                </Text>
            </View>
            
            <Text style={styles.subject}>{mail.subject}</Text>
            
            {/* Header Details */}
            <View style={styles.detailSection}>
                <View style={styles.header}>
                    <Text style={styles.label}>From:</Text>
                    <Text style={styles.valueSender}>{mail.sender}</Text>
                </View>
                
                <View style={styles.header}>
                    <Text style={styles.label}>Time:</Text>
                    <Text style={styles.value}>{mail.time}</Text>
                </View>
            </View>
            
            <View style={styles.divider} />

            {/* Message Body */}
            <Text style={styles.body}>{messageBody}</Text>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    contentContainer: {
        padding: 20, // Increased overall padding
        paddingBottom: 40,
    },
    
    // --- Warning Box (Minimalist Caution Style) ---
    warningBox: {
        backgroundColor: COLORS.spamWarningBg, 
        padding: 15, 
        borderRadius: 6,
        marginBottom: 25, 
        borderLeftWidth: 4,
        borderLeftColor: COLORS.spamWarningBorder,
    },
    warningText: {
        fontSize: 14,
        color: COLORS.senderHighlight,
        marginBottom: 3,
    },
    warningSubText: {
        fontSize: 13,
        color: COLORS.secondaryText,
        lineHeight: 18,
    },

    // --- Mail Content ---
    subject: {
        fontSize: 28, // Larger subject
        fontWeight: '700', // Extra bold
        color: COLORS.text,
        marginBottom: 25,
    },
    detailSection: {
        // Optional: Grouping the sender/time details
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 6, 
    },
    label: {
        fontSize: 14,
        fontWeight: '500',
        color: COLORS.secondaryText,
        width: 70, // Slightly wider label
    },
    value: {
        fontSize: 15,
        color: COLORS.text,
        flex: 1,
    },
    valueSender: {
        fontSize: 15,
        color: COLORS.senderHighlight, // Use red for sender
        fontWeight: '600',
        flex: 1,
    },
    divider: {
        height: 1,
        backgroundColor: COLORS.separator,
        marginVertical: 20,
    },
    body: {
        fontSize: 16,
        lineHeight: 26, // Increased line height for better reading
        color: COLORS.text,
        minHeight: 200,
        paddingHorizontal: 5, // Slight horizontal padding to separate from edges
    },
    errorText: { 
        fontSize: 16, 
        color: COLORS.spamRed, 
        textAlign: 'center', 
        marginTop: 50 
    }
});

export default SpamDetailsScreen;