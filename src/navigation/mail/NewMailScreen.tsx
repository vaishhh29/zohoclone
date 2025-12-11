import React, { useState, useEffect, useCallback } from 'react'; 
import { 
    View, Text, TextInput, TouchableOpacity, StyleSheet, 
    ScrollView, Image, ActivityIndicator, SafeAreaView, StatusBar 
} from 'react-native';

import { useAuth } from '../../contexts/AuthContext';

const sendIconPng = require('../../../assets/sent.png'); 
const attachIcon = require('../../../assets/attach.png');
// Using a placeholder for a 'close' or 'cancel' icon if needed, 
// but using a simple text button for cancellation here.

const PRIMARY_BLUE = '#007AFF'; // Modern iOS/material blue
const DISABLED_COLOR = '#b3d8ff'; // Lightened blue for disabled state
const DIVIDER_COLOR = '#e0e0e0';
const TEXT_COLOR = '#2c3e50'; // Dark text
const PLACEHOLDER_COLOR = '#95a5a6';

const MAIL_API_BASE_URL = 'https://gemmiform-enforcedly-brittany.ngrok-free.dev/device/mail/';
const SEND_API_URL = 'https://gemmiform-enforcedly-brittany.ngrok-free.dev/device/send/';

// --- MessageBox Component (Updated Styles) ---
const MessageBox = React.memo(({ message, type, isVisible }) => {
    if (!isVisible) return null;

    let boxStyle;
    switch (type) {
        case 'error':
            boxStyle = styles.messageBoxError;
            break;
        case 'success':
            boxStyle = styles.messageBoxSuccess;
            break;
        case 'info':
            boxStyle = styles.messageBoxInfo;
            break;
        default:
            boxStyle = styles.messageBoxInfo;
    }

    return (
        <View style={[styles.messageBox, boxStyle]}>
            <Text style={styles.messageText}>{message}</Text>
        </View>
    );
});


const NewMailScreen = ({ navigation, route }) => {
    const { user } = useAuth();
    const senderEmail = user?.username; // Assuming username holds the email
    
    // Check for reply/forward params on load
    const { replyTo, subject: routeSubject, originalBody, body: forwardBody } = route.params || {};

    const formatOriginalBody = (text) => {
        if (!text) return '';
        // Add common email reply/forward delimiters
        return `\n\n\n\n---------- Original Message ----------\n${text.split('\n').map(line => `> ${line}`).join('\n')}`;
    };

    const initialBody = originalBody ? formatOriginalBody(originalBody) : (forwardBody || '');

    const [formData, setFormData] = useState({
        to: replyTo || '', // Pre-fill 'to' if replying
        cc: '',
        bcc: '',
        subject: routeSubject || '', // Pre-fill subject if replying/forwarding
        body: initialBody,
    });
    const [ccBccVisible, setCcBccVisible] = useState(false);
    const [status, setStatus] = useState({ text: '', type: '' }); 
    const [sending, setSending] = useState(false);

    const updateField = (name, value) => {
        setFormData(prev => ({ ...prev, [name]: value }));
    };
    
    const isSendDisabled = !formData.to.trim() || !formData.subject.trim() || !formData.body.trim() || sending;

    useEffect(() => {
        if (status.text) {
            const timer = setTimeout(() => {
                setStatus({ text: '', type: '' });
            }, 4000);
            return () => clearTimeout(timer);
        }
    }, [status]);

    // Function to fetch SMTP credentials (moved out for clean use)
    const fetchMailCredentials = useCallback(async (email) => {
        if (!email) {
            console.error('Error: Sender email is required for credential fetch.');
            return null;
        }
        try {
            const url = `${MAIL_API_BASE_URL}${encodeURIComponent(email)}/`;
            console.log("Fetching sender credentials from:", url);
            
            const response = await fetch(url);
            const data = await response.json();
            
            if (data && data.username) return data;
            if (Array.isArray(data) && data.length > 0 && data[0].username) return data[0];
            
            console.error('API returned valid response but no user data:', data);
            return null;

        } catch (error) {
            console.error('Error fetching mail credentials:', error);
            return null;
        }
    }, []);

    const handleSend = async () => {
        if (isSendDisabled) {
            setStatus({ text: 'Please fill in To, Subject, and Message Body.', type: 'error' });
            return;
        }
        setSending(true);
        setStatus({ text: 'Sending email via SMTP...', type: 'info' });

        try {
            const credentials = await fetchMailCredentials(senderEmail);

            if (!credentials || !credentials.username) {
                setStatus({ text: 'Failed to fetch sender credentials for sending.', type: 'error' });
                setSending(false);
                return;
            }

            const emailData = {
                from: credentials.username, 
                to: formData.to.trim(),
                subject: formData.subject.trim(),
                message: formData.body,
                cc: formData.cc.trim() || '',
                bcc: formData.bcc.trim() || '',
            };
            
            console.log('Sending email data to SMTP backend:', emailData);
            
            const response = await fetch(SEND_API_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(emailData),
            });
            
            if (!response.ok) {
                const errorText = await response.text();
                console.error('SMTP API error:', response.status, errorText);
                throw new Error(`Email API error: ${response.status}`);
            }
            
            // Assume success if no error is thrown
            setStatus({ text: `Email successfully sent to ${formData.to}!`, type: 'success' });

            // Clear form and navigate back after success
            setTimeout(() => {
                navigation.goBack();
            }, 1500);
            
        } catch (error) {
            console.error('Failed to send email via SMTP:', error);
            setStatus({
                text: 'Failed to send email. Check network or server logs.',
                type: 'error'
            });
        } finally {
            setSending(false);
        }
    };

    const handleAttach = () => {
        setStatus({ text: 'Attachment feature coming soon!', type: 'info' });
    };
    
    const handleCancel = () => {
        navigation.goBack();
    };

    // --- UI RENDER ---
    return (
        <SafeAreaView style={styles.safeArea}>
            <StatusBar barStyle="dark-content" backgroundColor="#fff" />
            <MessageBox message={status.text} type={status.type} isVisible={!!status.text} />

            {/* Header with Cancel and Send Button */}
            <View style={styles.header}>
                <TouchableOpacity onPress={handleCancel} style={styles.headerButton} disabled={sending}>
                    <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>

              

                <TouchableOpacity 
                    onPress={handleSend} 
                    style={[styles.headerButton, styles.sendButton, isSendDisabled && styles.sendButtonDisabled]}
                    disabled={isSendDisabled}
                >
                    {sending ? (
                        <ActivityIndicator color="#fff" size="small" />
                    ) : (
                        <Text style={styles.sendButtonText}>Send</Text>
                    )}
                </TouchableOpacity>
            </View>

            <ScrollView style={styles.container}>
                
                {/* From Field (Static) */}
                <View style={styles.inputGroup}>
                    <Text style={styles.staticLabel}>From: </Text>
                    <Text style={styles.staticInputText}>{senderEmail || 'loading...'}</Text>
                </View>
                <View style={styles.divider} />

                {/* To Field */}
                <View style={styles.inputGroup}>
                    <TextInput 
                        style={styles.input} 
                        placeholder="To:" 
                        placeholderTextColor={PLACEHOLDER_COLOR}
                        value={formData.to}
                        onChangeText={(text) => updateField('to', text)}
                        keyboardType="email-address"
                        autoCapitalize="none"
                        editable={!sending}
                    />
                    <TouchableOpacity 
                        onPress={() => setCcBccVisible(!ccBccVisible)} 
                        style={styles.ccBccToggleWrapper}
                        disabled={sending}
                    >
                        <Text style={styles.ccBccToggle}>{ccBccVisible ? '▲' : 'Cc/Bcc'}</Text>
                    </TouchableOpacity>
                </View>
                <View style={styles.divider} />


                {/* Cc/Bcc Fields (Conditional) */}
                {ccBccVisible && (
                    <>
                        <View style={styles.inputGroup}>
                            <TextInput 
                                style={styles.input} 
                                placeholder="Cc:"
                                placeholderTextColor={PLACEHOLDER_COLOR}
                                value={formData.cc} 
                                onChangeText={(text) => updateField('cc', text)}
                                keyboardType="email-address"
                                autoCapitalize="none"
                                editable={!sending}
                            />
                        </View>
                        <View style={styles.divider} />
                        <View style={styles.inputGroup}>
                            <TextInput 
                                style={styles.input} 
                                placeholder="Bcc:"
                                placeholderTextColor={PLACEHOLDER_COLOR}
                                value={formData.bcc} 
                                onChangeText={(text) => updateField('bcc', text)}
                                keyboardType="email-address"
                                autoCapitalize="none"
                                editable={!sending}
                            />
                        </View>
                        <View style={styles.divider} />
                    </>
                )}
                
                {/* Subject Field */}
                <View style={styles.inputGroup}> 
                    <TextInput 
                        style={[styles.input, styles.subjectInput]} 
                        placeholder="Subject"
                        placeholderTextColor={PLACEHOLDER_COLOR}
                        value={formData.subject}
                        onChangeText={(text) => updateField('subject', text)}
                        editable={!sending}
                    />
                </View>
                <View style={styles.divider} />
                
                {/* Body Input */}
                <TextInput
                    style={styles.bodyInput}
                    placeholder="Compose email..."
                    placeholderTextColor={PLACEHOLDER_COLOR}
                    multiline
                    textAlignVertical="top"
                    value={formData.body}
                    onChangeText={(text) => updateField('body', text)}
                    editable={!sending}
                />
            </ScrollView>
            
            {/* Minimalist Bottom Bar for Attachments */}
            {/* <View style={styles.bottomBar}>
                <TouchableOpacity 
                    onPress={handleAttach} 
                    style={styles.bottomIcon}
                    disabled={sending}
                >
                    <Image source={attachIcon} style={styles.bottomIconImage} />
                </TouchableOpacity>
             
            </View> */}
        </SafeAreaView>
    );
};

// --- Styles (Updated) ---
const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: '#fff',
    },
    // --- Header ---
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 15,
        paddingVertical: 10,
        backgroundColor: '#fff',
        borderBottomWidth: 1,
        borderBottomColor: DIVIDER_COLOR,
    },
    headerButton: {
        paddingVertical: 5,
        paddingHorizontal: 10,
    },
    cancelButtonText: {
        color: PRIMARY_BLUE,
        fontSize: 16,
    },
    headerTitle: {
        fontSize: 17,
        fontWeight: '600',
        color: TEXT_COLOR,
    },
    sendButton: {
        backgroundColor: PRIMARY_BLUE,
        borderRadius: 20,
        minWidth: 70,
        alignItems: 'center',
    },
    sendButtonDisabled: {
        backgroundColor: DISABLED_COLOR,
    },
    sendButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
    // --- Message Box (Kept Floating) ---
    messageBox: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        padding: 15,
        zIndex: 100,
        alignItems: 'center',
        justifyContent: 'center',
    },
    messageBoxError: { backgroundColor: '#e74c3c' }, 
    messageBoxSuccess: { backgroundColor: '#2ecc71' },
    messageBoxInfo: { backgroundColor: '#3498db' },
    messageText: {
        color: '#fff',
        fontWeight: '600',
        fontSize: 15,
    },
    // --- Content ---
    container: {
        flex: 1,
        paddingHorizontal: 15,
    },
    inputGroup: {
        flexDirection: 'row',
        alignItems: 'center',
        minHeight: 48,
        paddingVertical: 5,
    },
    divider: {
        height: 1,
        backgroundColor: DIVIDER_COLOR,
    },
    // Static 'From' display
    staticLabel: {
        fontSize: 16,
        color: PLACEHOLDER_COLOR,
        width: 60, // Align with 'To:' placeholder start
    },
    staticInputText: {
        flex: 1,
        fontSize: 16,
        color: TEXT_COLOR,
        fontWeight: '500',
    },
    // Dynamic Input fields
    input: {
        flex: 1,
        height: 40,
        fontSize: 16,
        paddingHorizontal: 0, 
        color: TEXT_COLOR,
    },
    subjectInput: {
        fontWeight: '600', 
    },
    ccBccToggleWrapper: {
        paddingVertical: 5,
        paddingLeft: 10,
    },
    ccBccToggle: {
        color: PRIMARY_BLUE,
        fontSize: 14,
        fontWeight: '500',
    },
    bodyInput: {
        flexGrow: 1,
        minHeight: 300,
        fontSize: 16,
        paddingTop: 15, 
        paddingHorizontal: 0,
        color: TEXT_COLOR,
    },
    // --- Bottom Action Bar ---
    bottomBar: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 15,
        paddingVertical: 10,
        borderTopWidth: 1,
        borderTopColor: DIVIDER_COLOR,
        backgroundColor: '#fff',
    },
    bottomIcon: {
        marginRight: 15,
        padding: 5, // Tappable area
    },
    bottomIconImage: {
        width: 24, 
        height: 24,
        resizeMode: 'contain',
        tintColor: PRIMARY_BLUE, 
    },
});

export default NewMailScreen;