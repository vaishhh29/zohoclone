// src/screens/Mail/ComposeModal.js
import React, { useState } from 'react';
import { 
    View, 
    Text, 
    StyleSheet, 
    Modal, 
    TextInput, 
    TouchableOpacity, 
    ScrollView,
    Alert
} from 'react-native';

const ComposeModal = ({ visible, onClose, onSend }) => {
    const [showCC, setShowCC] = useState(false);
    const [showBCC, setShowBCC] = useState(false);
    const [formData, setFormData] = useState({
        to: '',
        cc: '',
        bcc: '',
        subject: '',
        body: '',
    });

    const handleSend = () => {
        if (!formData.to || !formData.subject) {
            Alert.alert('Error', 'Please fill in recipient and subject fields');
            return;
        }
        onSend(formData);
        // Reset form
        setFormData({
            to: '',
            cc: '',
            bcc: '',
            subject: '',
            body: '',
        });
        setShowCC(false);
        setShowBCC(false);
    };

    const handleClose = () => {
        setFormData({
            to: '',
            cc: '',
            bcc: '',
            subject: '',
            body: '',
        });
        setShowCC(false);
        setShowBCC(false);
        onClose();
    };

    return (
        <Modal
            visible={visible}
            animationType="slide"
            transparent={true}
            onRequestClose={handleClose}
        >
            <View style={styles.modalOverlay}>
                <View style={styles.modalContainer}>
                    {/* Header */}
                    <View style={styles.header}>
                        <Text style={styles.headerTitle}>New Message</Text>
                        <TouchableOpacity onPress={handleClose}>
                            <Text style={styles.closeButton}>✕</Text>
                        </TouchableOpacity>
                    </View>

                    <ScrollView style={styles.formContainer}>
                        {/* To Field */}
                        <View style={styles.inputRow}>
                            <Text style={styles.label}>To:</Text>
                            <TextInput
                                style={styles.input}
                                placeholder="recipient@example.com"
                                value={formData.to}
                                onChangeText={(text) => setFormData({...formData, to: text})}
                                keyboardType="email-address"
                                autoCapitalize="none"
                            />
                            <View style={styles.ccBccButtons}>
                                <TouchableOpacity onPress={() => setShowCC(!showCC)}>
                                    <Text style={styles.ccBccText}>Cc</Text>
                                </TouchableOpacity>
                                <TouchableOpacity onPress={() => setShowBCC(!showBCC)}>
                                    <Text style={styles.ccBccText}>Bcc</Text>
                                </TouchableOpacity>
                            </View>
                        </View>

                        {/* CC Field */}
                        {showCC && (
                            <View style={styles.inputRow}>
                                <Text style={styles.label}>Cc:</Text>
                                <TextInput
                                    style={styles.input}
                                    placeholder="cc@example.com"
                                    value={formData.cc}
                                    onChangeText={(text) => setFormData({...formData, cc: text})}
                                    keyboardType="email-address"
                                    autoCapitalize="none"
                                />
                            </View>
                        )}

                        {/* BCC Field */}
                        {showBCC && (
                            <View style={styles.inputRow}>
                                <Text style={styles.label}>Bcc:</Text>
                                <TextInput
                                    style={styles.input}
                                    placeholder="bcc@example.com"
                                    value={formData.bcc}
                                    onChangeText={(text) => setFormData({...formData, bcc: text})}
                                    keyboardType="email-address"
                                    autoCapitalize="none"
                                />
                            </View>
                        )}

                        {/* Subject Field */}
                        <View style={styles.inputRow}>
                            <Text style={styles.label}>Subject:</Text>
                            <TextInput
                                style={styles.input}
                                placeholder="Email subject"
                                value={formData.subject}
                                onChangeText={(text) => setFormData({...formData, subject: text})}
                            />
                        </View>

                        {/* Body Field */}
                        <View style={styles.bodyContainer}>
                            <TextInput
                                style={styles.bodyInput}
                                placeholder="Compose your email..."
                                value={formData.body}
                                onChangeText={(text) => setFormData({...formData, body: text})}
                                multiline
                                numberOfLines={10}
                                textAlignVertical="top"
                            />
                        </View>
                    </ScrollView>

                    {/* Footer with Actions */}
                    <View style={styles.footer}>
                        <TouchableOpacity style={styles.attachButton}>
                            <Text style={styles.attachIcon}>📎</Text>
                            <Text style={styles.attachText}>Attach</Text>
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.sendButton} onPress={handleSend}>
                            <Text style={styles.sendText}>Send</Text>
                            <Text style={styles.sendIcon}>➤</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    modalContainer: {
        width: '90%',
        maxWidth: 600,
        height: '80%',
        backgroundColor: '#fff',
        borderRadius: 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 5,
        elevation: 10,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 15,
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
        backgroundColor: '#007bff',
        borderTopLeftRadius: 10,
        borderTopRightRadius: 10,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#fff',
    },
    closeButton: {
        fontSize: 24,
        color: '#fff',
        fontWeight: '300',
    },
    formContainer: {
        flex: 1,
        padding: 15,
    },
    inputRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 15,
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
        paddingBottom: 10,
    },
    label: {
        fontSize: 16,
        fontWeight: '600',
        color: '#333',
        width: 70,
    },
    input: {
        flex: 1,
        fontSize: 16,
        color: '#333',
        paddingVertical: 5,
    },
    ccBccButtons: {
        flexDirection: 'row',
        gap: 10,
    },
    ccBccText: {
        fontSize: 14,
        color: '#007bff',
        fontWeight: '600',
        marginLeft: 10,
    },
    bodyContainer: {
        flex: 1,
        marginTop: 10,
    },
    bodyInput: {
        flex: 1,
        fontSize: 16,
        color: '#333',
        padding: 10,
        backgroundColor: '#f9f9f9',
        borderRadius: 5,
        minHeight: 200,
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 15,
        borderTopWidth: 1,
        borderTopColor: '#eee',
    },
    attachButton: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 10,
        borderRadius: 5,
        backgroundColor: '#f0f0f0',
    },
    attachIcon: {
        fontSize: 18,
        marginRight: 5,
    },
    attachText: {
        fontSize: 16,
        color: '#333',
        fontWeight: '600',
    },
    sendButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#007bff',
        paddingVertical: 12,
        paddingHorizontal: 25,
        borderRadius: 25,
    },
    sendText: {
        fontSize: 16,
        color: '#fff',
        fontWeight: '600',
        marginRight: 8,
    },
    sendIcon: {
        fontSize: 16,
        color: '#fff',
    },
});

export default ComposeModal