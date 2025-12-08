import React, { useState, useEffect } from 'react'; 
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Image } from 'react-native';

// ⚠️ IMPORTANT: UPDATE THESE PATHS to the exact location of your PNG files.
// Assuming your PNGs are at the correct location relative to this file.
// Note: In a real environment, it's better to use vector icons (like FontAwesome, Ionicons) 
// instead of requiring local PNG paths, as they scale better and are often easier to bundle.
const sendIconPng = require('../../../assets/sent.png'); 
const attachIcon = require('../../../assets/attach.png');

// --- CONSTANTS & STYLES ---
const PRIMARY_BLUE = '#1e90ff';
const ALERT_COLOR = '#dc3545';
const SUCCESS_COLOR = '#28a745';
const INFO_COLOR = '#17a2b8';
const DISABLED_COLOR = '#ccc';
const TEXT_COLOR = '#333';
const LABEL_COLOR = '#888';
const DIVIDER_COLOR = '#f0f0f0';

// Custom MessageBox Component (Inline Replacement for Alerts)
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

    const updateField = (name, value) => {
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const isSendDisabled = !formData.to.trim() || !formData.subject.trim() || !formData.body.trim();

    // Clear status message after a few seconds
    useEffect(() => {
        if (status.text) {
            const timer = setTimeout(() => {
                setStatus({ text: '', type: '' });
            }, 3000);
            return () => clearTimeout(timer);
        }
    }, [status]);

    const handleSend = () => {
        if (isSendDisabled) {
            setStatus({ text: 'Please fill in To, Subject, and Message Body.', type: 'error' });
            return;
        }

        // Simulate sending
        setStatus({ text: `Email successfully sent to ${formData.to}!`, type: 'success' });
        
        // Delay navigation back
        setTimeout(() => {
            // In a real app, you would reset the form or navigate here
            // setFormData({ to: '', cc: '', bcc: '', subject: '', body: '' });
            navigation.goBack();
        }, 1500);
    };

    const handleAttach = () => {
        // Provides feedback when the attachment icon is tapped
        setStatus({ text: 'Attachment selection is a mock feature in this version.', type: 'info' });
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
                        value={formData.to}
                        onChangeText={(text) => updateField('to', text)}
                        keyboardType="email-address" 
                    />
                    <TouchableOpacity 
                        onPress={() => setCcBccVisible(!ccBccVisible)} 
                        style={styles.ccBccToggleWrapper}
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
                                value={formData.cc} 
                                onChangeText={(text) => updateField('cc', text)}
                                keyboardType="email-address"
                            />
                        </View>
                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>Bcc:</Text>
                            <TextInput 
                                style={styles.input} 
                                placeholder="Blind Carbon Copy" 
                                value={formData.bcc} 
                                onChangeText={(text) => updateField('bcc', text)}
                                keyboardType="email-address"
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
                        value={formData.subject}
                        onChangeText={(text) => updateField('subject', text)}
                    />
                </View>
                
                {/* Horizontal Rule below Subject */}
                <View style={styles.subjectDivider} />
                
                {/* Message Body */}
                <TextInput
                    style={styles.bodyInput}
                    placeholder="Message..." 
                    multiline
                    textAlignVertical="top"
                    value={formData.body}
                    onChangeText={(text) => updateField('body', text)}
                />
            </ScrollView>

            {/* Footer / Action Bar */}
            <View style={styles.footer}>
                <View style={styles.iconBar}>
                    <TouchableOpacity onPress={handleAttach} style={styles.footerIcon}>
                        {/* PNG for attachment icon */}
                        <Image source={attachIcon} style={styles.footerIconImage} />
                    </TouchableOpacity>
                </View>
                {/* Send Button (Disabled logic applied) */}
                <TouchableOpacity 
                    onPress={handleSend} 
                    style={[styles.sendButton, isSendDisabled && styles.sendButtonDisabled]}
                    disabled={isSendDisabled}
                >
                    <Image source={sendIconPng} style={styles.sendIcon} /> 
                    <Text style={styles.sendButtonText}>Send</Text>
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

    // ------------------------
    // --- MESSAGE BOX STYLES ---
    // ------------------------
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

    // ------------------------
    // --- CONTENT STYLES ---
    // ------------------------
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
    
    // Horizontal Rule below Subject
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

    // ------------------------
    // --- FOOTER STYLES ---
    // ------------------------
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