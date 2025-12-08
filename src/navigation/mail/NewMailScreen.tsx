import React, { useState, useEffect } from 'react'; 
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Image, ActivityIndicator } from 'react-native';

const sendIconPng = require('../../../assets/sent.png'); 
const attachIcon = require('../../../assets/attach.png');

const PRIMARY_BLUE = '#1e90ff';
const ALERT_COLOR = '#dc3545';
const SUCCESS_COLOR = '#28a745';
const INFO_COLOR = '#17a2b8';
const DISABLED_COLOR = '#ccc';
const TEXT_COLOR = '#333';
const LABEL_COLOR = '#888';
const DIVIDER_COLOR = '#f0f0f0';

const MAIL_API_URL = 'https://aura-haustorial-elayne.ngrok-free.dev/device/mail/';
const SEND_API_URL = 'https://aura-haustorial-elayne.ngrok-free.dev/device/send/';

// Custom MessageBox Component
const MessageBox = ({ message, type, isVisible }) => {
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
};

const NewMailScreen = ({ navigation }) => {
    const [formData, setFormData] = useState({
        to: '',
        cc: '',
        bcc: '',
        subject: '',
        body: '',
    });
    const [ccBccVisible, setCcBccVisible] = useState(false);
    const [status, setStatus] = useState({ text: '', type: '' }); 
    const [sending, setSending] = useState(false);

    const updateField = (name, value) => {
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const isSendDisabled = !formData.to.trim() || !formData.subject.trim() || !formData.body.trim() || sending;

    // Clear status message after a few seconds
    useEffect(() => {
        if (status.text) {
            const timer = setTimeout(() => {
                setStatus({ text: '', type: '' });
            }, 4000);
            return () => clearTimeout(timer);
        }
    }, [status]);

    // Fetch sender credentials from API
    const fetchMailCredentials = async () => {
        try {
            const response = await fetch(MAIL_API_URL);
            const data = await response.json();
            
            if (Array.isArray(data) && data.length > 0) {
                return data[0];
            }
            return data;
        } catch (error) {
            console.error('Error fetching mail credentials:', error);
            return null;
        }
    };

    const handleSend = async () => {
        if (isSendDisabled) {
            setStatus({ text: 'Please fill in To, Subject, and Message Body.', type: 'error' });
            return;
        }

        setSending(true);
        setStatus({ text: 'Sending email via SMTP...', type: 'info' });

        try {
            // Get sender credentials
            const credentials = await fetchMailCredentials();
            if (!credentials) {
                setStatus({ text: 'Failed to fetch sender credentials.', type: 'error' });
                setSending(false);
                return;
            }

            // Prepare email data for SMTP backend
            const emailData = {
                from:"sales@msrautomation.com",
                to: formData.to.trim(),
                subject: formData.subject.trim(),
                message: formData.body,
                cc: formData.cc.trim() || '',
                bcc: formData.bcc.trim() || '',
            };

            console.log('Sending email via SMTP backend:', emailData);

            // Send email via SMTP backend API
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

            const result = await response.json();
            console.log('Email sent successfully via SMTP:', result);

            setStatus({ text: `Email successfully sent to ${formData.to}!`, type: 'success' });
            
            // Clear form after successful send
            setTimeout(() => {
                setFormData({ to: '', cc: '', bcc: '', subject: '', body: '' });
                setCcBccVisible(false);
                navigation.goBack();
            }, 1500);

        } catch (error) {
            console.error('Failed to send email via SMTP:', error);
            setStatus({ 
                text: 'Failed to send email via SMTP. Please try again.', 
                type: 'error' 
            });
        } finally {
            setSending(false);
        }
    };

    const handleAttach = () => {
        setStatus({ text: 'Attachment feature coming soon!', type: 'info' });
    };

    return (
        <View style={styles.fullScreenContainer}>
            <MessageBox message={status.text} type={status.type} isVisible={!!status.text} />

            <ScrollView style={styles.container}>
                {/* To: Field */}
                <View style={styles.inputGroup}>
                    <Text style={styles.label}>To:</Text>
                    <TextInput 
                        style={styles.input} 
                        placeholder="Recipients" 
                        placeholderTextColor="#999"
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
                        <Text style={styles.ccBccToggle}>Cc/Bcc</Text>
                    </TouchableOpacity>
                </View>

                {/* Cc/Bcc Fields */}
                {ccBccVisible && (
                    <>
                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>Cc:</Text>
                            <TextInput 
                                style={styles.input} 
                                placeholder="Carbon Copy"
                                placeholderTextColor="#999"
                                value={formData.cc} 
                                onChangeText={(text) => updateField('cc', text)}
                                keyboardType="email-address"
                                autoCapitalize="none"
                                editable={!sending}
                            />
                        </View>
                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>Bcc:</Text>
                            <TextInput 
                                style={styles.input} 
                                placeholder="Blind Carbon Copy"
                                placeholderTextColor="#999"
                                value={formData.bcc} 
                                onChangeText={(text) => updateField('bcc', text)}
                                keyboardType="email-address"
                                autoCapitalize="none"
                                editable={!sending}
                            />
                        </View>
                    </>
                )}

                {/* Subject: Field */}
                <View style={styles.inputGroup}> 
                    <Text style={styles.label}>Subject:</Text>
                    <TextInput 
                        style={[styles.input, styles.subjectInput]} 
                        placeholder="Subject"
                        placeholderTextColor="#999"
                        value={formData.subject}
                        onChangeText={(text) => updateField('subject', text)}
                        editable={!sending}
                    />
                </View>
                
                <View style={styles.subjectDivider} />
                
                {/* Message Body */}
                <TextInput
                    style={styles.bodyInput}
                    placeholder="Message..."
                    placeholderTextColor="#999"
                    multiline
                    textAlignVertical="top"
                    value={formData.body}
                    onChangeText={(text) => updateField('body', text)}
                    editable={!sending}
                />
            </ScrollView>

            {/* Footer / Action Bar */}
            <View style={styles.footer}>
                <View style={styles.iconBar}>
                    <TouchableOpacity 
                        onPress={handleAttach} 
                        style={styles.footerIcon}
                        disabled={sending}
                    >
                        <Image source={attachIcon} style={styles.footerIconImage} />
                    </TouchableOpacity>
                </View>
                
                <TouchableOpacity 
                    onPress={handleSend} 
                    style={[styles.sendButton, isSendDisabled && styles.sendButtonDisabled]}
                    disabled={isSendDisabled}
                >
                    {sending ? (
                        <ActivityIndicator color="#fff" size="small" />
                    ) : (
                        <>
                            <Image source={sendIconPng} style={styles.sendIcon} /> 
                            <Text style={styles.sendButtonText}>Send</Text>
                        </>
                    )}
                </TouchableOpacity>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    fullScreenContainer: {
        flex: 1,
        backgroundColor: '#fff',
    },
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
    messageBoxError: {
        backgroundColor: ALERT_COLOR, 
    },
    messageBoxSuccess: {
        backgroundColor: SUCCESS_COLOR, 
    },
    messageBoxInfo: {
        backgroundColor: INFO_COLOR, 
    },
    messageText: {
        color: '#fff',
        fontWeight: '600',
        fontSize: 15,
    },
    container: {
        flex: 1,
        paddingHorizontal: 15,
    },
    inputGroup: {
        flexDirection: 'row',
        alignItems: 'center',
        borderBottomColor: DIVIDER_COLOR, 
        paddingVertical: 5,
        minHeight: 45,
    },
    subjectDivider: {
        height: 1,
        backgroundColor: DIVIDER_COLOR,
        marginVertical: 5,
        marginHorizontal: 0,
    },
    label: {
        width: 70, 
        fontSize: 16,
        fontWeight: '500',
        color: LABEL_COLOR, 
    },
    input: {
        flex: 1,
        height: 40,
        fontSize: 16,
        paddingHorizontal: 0, 
        color: TEXT_COLOR,
    },
    subjectInput: {
        fontWeight: '600', 
        fontSize: 17,
    },
    ccBccToggleWrapper: {
        position: 'absolute',
        right: 0,
        top: 10,
        padding: 5, 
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
        padding: 10,
        paddingHorizontal: 0, 
        marginTop: 10,
        borderWidth: 0, 
        color: TEXT_COLOR,
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 15,
        paddingVertical: 8,
        borderTopWidth: 1,
        borderTopColor: DIVIDER_COLOR,
        backgroundColor: '#fff', 
    },
    iconBar: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    footerIcon: {
        marginRight: 15,
    },
    footerIconImage: {
        width: 24, 
        height: 24,
        resizeMode: 'contain',
        tintColor: LABEL_COLOR, 
    },
    sendButton: {
        backgroundColor: PRIMARY_BLUE, 
        borderRadius: 20,
        paddingVertical: 8,
        paddingHorizontal: 20,
        flexDirection: 'row', 
        alignItems: 'center', 
        justifyContent: 'center',
        minWidth: 80,
    },
    sendButtonDisabled: {
        backgroundColor: DISABLED_COLOR, 
    },
    sendIcon: {
        width: 18, 
        height: 18,
        resizeMode: 'contain',
        tintColor: '#fff', 
        marginRight: 5, 
    },
    sendButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
});

export default NewMailScreen;