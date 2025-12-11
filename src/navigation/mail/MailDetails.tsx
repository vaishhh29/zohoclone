import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Image,
    SafeAreaView,
    StatusBar,
    // Using Ionicons or similar libraries is recommended in production, 
    // but using a placeholder for the back icon here.
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';

// --- ICON ASSETS ---
// Keeping icons for reply/forward/back only.
const ICON_ASSETS = {
    // Assuming a simple visual for 'back' is available. 
    // Using a chevron placeholder as it's common in modern mobile UIs.
    back: require('../../../assets/back.png'), 
    reply: require('../../../assets/reply.png'), 
    forward: require('../../../assets/forward.png'), 
};

// --- UTILITY FUNCTIONS ---
const formatDate = (dateString) => {
    if (!dateString) return 'Unknown date';
    
    try {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            weekday: 'short',
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: 'numeric',
            minute: '2-digit',
            hour12: true,
        });
    } catch (error) {
        return dateString;
    }
};

const MailDetailScreen = () => {
    const navigation = useNavigation();
    const route = useRoute();
    // Assuming mail object structure remains consistent: { subject, sender, senderEmail, fullData: { text, date, attachments, ... } }
    const { mail } = route.params; 

    // Removed isStarred state and toggleStar function as they are no longer used in the UI.

    const handleReply = () => {
        navigation.navigate('NewMail', {
            replyTo: mail.senderEmail,
            subject: `Re: ${mail.subject}`,
            // IMPORTANT: Use fullData.text for reply body
            originalBody: mail.fullData?.text, 
        });
    };

    const handleForward = () => {
        navigation.navigate('NewMail', {
            subject: `Fwd: ${mail.subject}`,
            // IMPORTANT: Use fullData.text for forward body
            body: mail.fullData?.text,
        });
    };

    // Removed handleDelete function as it is no longer used in the UI.

    // Determine the main content for the body
    const emailContent = mail.fullData?.text || 'No content available';

    // Helper function to get avatar color (assuming you have this utility elsewhere, otherwise it defaults)
    const getAvatarColor = (name) => {
        if (!name) return '#bdc3c7';
        const charCode = name.charCodeAt(0);
        const colors = ['#2980b9', '#27ae60', '#8e44ad', '#f39c12', '#c0392b'];
        return colors[charCode % colors.length];
    };

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor="#fff" />
            
            {/* Header (Top Bar) - Clean and Minimal */}
            <View style={styles.header}>
               
                
                {/* No actions (star/delete) in the header now */}
                
            </View>

            <ScrollView style={styles.content}>
                
                {/* Subject */}
                <Text style={styles.subject}>{mail.subject || 'No Subject'}</Text>

                {/* Sender/Recipient Info Card */}
                <View style={styles.infoCard}>
                    
                    {/* Top Row: Avatar, Name, Email */}
                    <View style={styles.senderHeader}>
                        <View style={[styles.avatar, { backgroundColor: getAvatarColor(mail.sender) }]}>
                            <Text style={styles.avatarText}>
                                {mail.sender ? mail.sender.charAt(0).toUpperCase() : '?'}
                            </Text>
                        </View>
                        
                        <View style={styles.senderInfo}>
                            <Text style={styles.senderName} numberOfLines={1}>{mail.sender || 'Unknown Sender'}</Text>
                            <View style={styles.recipientContainer}>
                                <Text style={styles.recipientText}>to Me</Text> 
                                <Text style={styles.emailText} numberOfLines={1}>{` <${mail.senderEmail}>`}</Text>
                            </View>
                        </View>
                        {/* Date/Time aligned right */}
                        <Text style={styles.date}>{formatDate(mail.fullData?.date)}</Text>
                    </View>
                </View>

                {/* Email Body */}
                <View style={styles.bodyContainer}>
                    <Text style={styles.bodyText}>
                        {emailContent}
                    </Text>
                </View>

                {/* Attachments (if any) */}
                {mail.fullData?.attachments && mail.fullData.attachments.length > 0 && (
                    <View style={styles.attachmentsSection}>
                        <Text style={styles.attachmentsTitle}>Attachments ({mail.fullData.attachments.length}):</Text>
                        {mail.fullData.attachments.map((attachment, index) => (
                            <TouchableOpacity key={index} style={styles.attachmentItem}>
                                <Text style={styles.attachmentName} numberOfLines={1}>{attachment.filename}</Text>
                                <Text style={styles.attachmentSize}>1.2 MB</Text> {/* Placeholder for size */}
                            </TouchableOpacity>
                        ))}
                    </View>
                )}
            </ScrollView>

            {/* Floating Action Bar (Bottom) */}
            <View style={styles.actionBar}>
                <TouchableOpacity style={styles.actionButton} onPress={handleReply}>
                    <Image source={ICON_ASSETS.reply} style={[styles.actionButtonIcon]} />
                    <Text style={styles.actionButtonText}>Reply</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.actionButton} onPress={handleForward}>
                    <Image source={ICON_ASSETS.forward} style={[styles.actionButtonIcon]} />
                    <Text style={styles.actionButtonText}>Forward</Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff', // Pure white background for a clean look
    },
    // --- Header ---
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'flex-start', // Start aligned
        paddingHorizontal: 15,
        paddingVertical: 10,
        backgroundColor: '#fff',
        borderBottomWidth: 0, // Removed border for floating look
        minHeight: 50,
    },
    headerIcon: {
        width: 24, // Slightly larger icon
        height: 24,
        tintColor: '#2c3e50', // Darker tint
    },
    iconButton: {
        padding: 5,
        marginRight: 10,
    },
    headerActions: {
        flex: 1, // Take up remaining space
        alignItems: 'flex-start',
    },
    folderText: {
        fontSize: 16,
        fontWeight: '500',
        color: '#7f8c8d',
    },
    // --- Content ---
    content: {
        flex: 1,
        paddingHorizontal: 15,
    },
    subject: {
        fontSize: 26,
        fontWeight: '900', // Very bold
        color: '#2c3e50',
        marginTop: 10,
        marginBottom: 20,
    },
    // --- Info Card ---
    infoCard: {
        marginBottom: 10,
        backgroundColor: '#fff',
    },
    senderHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    avatar: {
        width: 48, 
        height: 48,
        borderRadius: 24,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 15,
    },
    avatarText: {
        color: '#fff',
        fontSize: 22,
        fontWeight: '600',
    },
    senderInfo: {
        flex: 1,
        marginRight: 10,
        justifyContent: 'center',
    },
    senderName: {
        fontSize: 17,
        fontWeight: '700',
        color: '#34495e',
    },
    recipientContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    recipientText: {
        fontSize: 13,
        color: '#7f8c8d',
        marginRight: 2,
    },
    emailText: {
        fontSize: 13,
        color: '#95a5a6',
    },
    date: {
        fontSize: 12,
        color: '#95a5a6',
        alignSelf: 'flex-start',
        marginTop: 4,
    },
    // --- Body ---
    bodyContainer: {
        paddingVertical: 15,
        marginBottom: 20,
        borderTopWidth: 1,
        borderTopColor: '#ecf0f1', // Light separator
    },
    bodyText: {
        fontSize: 16,
        lineHeight: 26,
        color: '#2c3e50',
    },
    // --- Attachments ---
    attachmentsSection: {
        marginBottom: 30,
        paddingHorizontal: 0,
    },
    attachmentsTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: '#34495e',
        marginBottom: 10,
    },
    attachmentItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 15,
        backgroundColor: '#f8f9fa', // Very light background
        borderRadius: 10,
        marginBottom: 8,
        borderWidth: 1,
        borderColor: '#ecf0f1',
    },
    attachmentName: {
        fontSize: 14,
        color: '#34495e',
        fontWeight: '500',
    },
    attachmentSize: {
        fontSize: 13,
        color: '#95a5a6',
    },
    // --- Action Bar (Floating) ---
    actionBar: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        paddingVertical: 10,
        paddingHorizontal: 15,
        backgroundColor: '#fff',
        borderTopWidth: 1,
        borderTopColor: '#ecf0f1',
        // Subtle shadow/elevation for a floating effect
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 5,
    },
    actionButton: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 10,
        paddingHorizontal: 20,
        backgroundColor: '#e6f0ff', // Very light blue background for contrast
        borderRadius: 25, 
        flex: 0.45,
        justifyContent: 'center',
    },
    actionButtonIcon: {
        width: 20,
        height: 20,
        marginRight: 8,
        tintColor: '#007bff', // Primary blue color
    },
    actionButtonText: {
        color: '#007bff',
        fontSize: 15,
        fontWeight: '600',
    },
});

export default MailDetailScreen;