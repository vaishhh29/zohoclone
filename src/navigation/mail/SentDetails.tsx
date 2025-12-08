import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useRoute } from '@react-navigation/native';

const SentDetails = () => {
    const route = useRoute();
    const { mail } = route.params;

    const hasCC = mail.cc && mail.cc.trim() !== '';
    const hasBCC = mail.bcc && mail.bcc.trim() !== '';
    
    const formattedDateTime = mail.time; 

    return (
        <ScrollView style={detailStyles.container}>
            
            {/* 1. Header Block (Metadata) */}
            <View style={detailStyles.metadataBlock}>
                
                {/* Date/Time (Absolute Top Right) */}
                <Text style={detailStyles.dateTime}>{formattedDateTime}</Text>

                {/* Sender/Recipient Details Container */}
                {/* Note: This View is added to push the detail rows below the date/time area */}
                <View style={detailStyles.detailContainer}> 
                    
                    {/* From (Sender) */}
                    <View style={detailStyles.detailRow}>
                        <Text style={detailStyles.label}>From:</Text>
                        <Text style={detailStyles.value} numberOfLines={1}>Me ({mail.fromEmail || 'Unknown'})</Text>
                    </View>

                    {/* To (Recipient) */}
                    <View style={detailStyles.detailRow}>
                        <Text style={detailStyles.label}>To:</Text>
                        <Text style={detailStyles.value} numberOfLines={1}>{mail.recipient || 'N/A'}</Text>
                    </View>

                    {/* CC (Conditional) */}
                    {hasCC && (
                        <View style={detailStyles.detailRow}>
                            <Text style={detailStyles.label}>CC:</Text>
                            <Text style={detailStyles.value} numberOfLines={1}>{mail.cc}</Text>
                        </View>
                    )}

                    {/* BCC (Conditional) */}
                    {hasBCC && (
                        <View style={detailStyles.detailRow}>
                            <Text style={detailStyles.label}>BCC:</Text>
                            <Text style={detailStyles.value} numberOfLines={1}>{mail.bcc}</Text>
                        </View>
                    )}
                </View>
                
                {/* Separator Line before Subject */}
                <View style={detailStyles.subjectSeparator} />

                {/* Subject (Placed BELOW the From/To/CC/BCC details) */}
                <Text style={detailStyles.subject}>
                    <Text style={detailStyles.label}>Subject:</Text> {mail.subject || 'No Subject'}
                </Text>
            </View>
            
            {/* 2. Message Body */}
            <Text style={detailStyles.body}>{mail.messageBody || 'No message body available.'}</Text>
        </ScrollView>
    );
};

const detailStyles = StyleSheet.create({
    container: { 
        flex: 1, 
        backgroundColor: '#f8f9fa',
        padding: 10,
    },
    
    // --- 1. Metadata Block (Header Card) ---
    metadataBlock: {
        backgroundColor: '#ffffff',
        borderRadius: 10,
        padding: 15,
        marginBottom: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
        elevation: 3,
    },
    
    // Date/Time
    dateTime: { 
        position: 'absolute',
        top: 15,
        right: 15,
        fontSize: 13, 
        color: '#95a5a6',
        zIndex: 1, // Ensure date/time is on top
    },

    // Container to push the From/To rows down, away from the date/time
    detailContainer: {
        paddingTop: 10, // Added padding to push content below the absolute date/time
    },
    
    // Detail Rows (From, To, CC, BCC)
    detailRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 5,
        // No longer need paddingRight here since detailContainer handles the offset
    },
    label: { 
        fontSize: 14, 
        fontWeight: '600', 
        color: '#34495e', 
        minWidth: 60,
        marginRight: 5,
    },
    value: { 
        flex: 1,
        fontSize: 14, 
        color: '#2c3e50',
    },

    // Subject Styling (Now part of the block)
    subjectSeparator: {
        height: 1,
        backgroundColor: '#ecf0f1',
        marginVertical: 10,
    },
    subject: { 
        fontSize: 16, 
        fontWeight: '700', 
        color: '#2c3e50',
    },
    
    // --- 2. Message Body Section ---
    body: { 
        fontSize: 16, 
        lineHeight: 25, 
        color: '#34495e',
        backgroundColor: '#ffffff', 
        padding: 15,
        borderRadius: 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 1,
        elevation: 1,
    },
});

export default SentDetails;