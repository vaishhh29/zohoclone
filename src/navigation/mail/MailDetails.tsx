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
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';

// Assuming you have a back arrow icon in your assets, using a generic placeholder if 'back' isn't available
const ICON_ASSETS = {
    back: require('../../../assets/back.png'), // Placeholder for back arrow
    starFilled: require('../../../assets/star_out.png'),
    starOutline: require('../../../assets/fav.png'),
    reply: require('../../../assets/reply.png'), 
    forward: require('../../../assets/forward.png'), 
    delete: require('../../../assets/trash.png'), 
};

const MailDetailScreen = () => {
    const navigation = useNavigation();
    const route = useRoute();
    const { mail } = route.params;

    const [isStarred, setIsStarred] = useState(mail.isStarred || false);

    const toggleStar = () => {
        setIsStarred(!isStarred);
        // TODO: Call API to update starred status on server
    };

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

    const handleDelete = () => {
        // TODO: Implement delete functionality
        navigation.goBack();
    };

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

    // Determine the main content for the body
    const emailContent = mail.fullData?.text || 'No content available';

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor="#fff" />
            
            {/* Header (Top Bar) */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.iconButton}>
                    
                </TouchableOpacity>
                
                <View style={styles.headerActions}> 
                    <TouchableOpacity onPress={toggleStar} style={styles.iconButton}>
                        <Image
                            source={isStarred ? ICON_ASSETS.starFilled : ICON_ASSETS.starOutline}
                            style={[styles.headerIcon, { tintColor: isStarred ? '#FFC107' : '#95a5a6' }]}
                        />
                    </TouchableOpacity>
                    
                    <TouchableOpacity onPress={handleDelete} style={styles.iconButton}>
                        <Image source={ICON_ASSETS.delete} style={styles.headerIcon} />
                    </TouchableOpacity>
                </View>
            </View>

            <ScrollView style={styles.content}>
                
                {/* Subject */}
                <Text style={styles.subject}>{mail.subject || 'No Subject'}</Text>

                {/* Sender/Recipient Info Card */}
                <View style={styles.infoCard}>
                    
                    {/* Top Row: Avatar, Name, Email */}
                    <View style={styles.senderHeader}>
                        <View style={styles.avatar}>
                            <Text style={styles.avatarText}>
                                {mail.sender ? mail.sender.charAt(0).toUpperCase() : '?'}
                            </Text>
                        </View>
                        
                        <View style={styles.senderInfo}>
                            <Text style={styles.senderName}>{mail.sender || 'Unknown Sender'}</Text>
                            {/* Display email address and recipient info */}
                            <Text style={styles.recipientText}>to Me</Text> 
                            <Text style={styles.emailText}>{`(${mail.senderEmail})`}</Text>
                        </View>
                    </View>

                    {/* Date/Time (Moved inside the card for better visual grouping) */}
                    <Text style={styles.date}>{formatDate(mail.fullData?.date)}</Text>
                </View>

                {/* Email Body */}
                <View style={styles.bodyContainer}>
                    <Text style={styles.bodyText}>
                        {/* 🌟 CHANGED: Only show fullData.text or 'No content available' 🌟 */}
                        {emailContent}
                    </Text>
                </View>

                {/* Attachments (if any) */}
                {mail.fullData?.attachments && mail.fullData.attachments.length > 0 && (
                    <View style={styles.attachmentsSection}>
                        <Text style={styles.attachmentsTitle}>Attachments ({mail.fullData.attachments.length}):</Text>
                        {mail.fullData.attachments.map((attachment, index) => (
                            <TouchableOpacity key={index} style={styles.attachmentItem}>
                                <Text style={styles.attachmentName}>{attachment.filename}</Text>
                                <Text style={styles.attachmentSize}>1.2 MB</Text> {/* Placeholder for size */}
                            </TouchableOpacity>
                        ))}
                    </View>
                )}
            </ScrollView>

            {/* Floating Action Bar */}
            <View style={styles.actionBar}>
                <TouchableOpacity style={styles.actionButton} onPress={handleReply}>
                    <Image source={ICON_ASSETS.reply} style={[styles.actionButtonIcon, { tintColor: '#007bff' }]} />
                    <Text style={styles.actionButtonText}>Reply</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.actionButton} onPress={handleForward}>
                    <Image source={ICON_ASSETS.forward} style={[styles.actionButtonIcon, { tintColor: '#007bff' }]} />
                    <Text style={styles.actionButtonText}>Forward</Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8f9fa', // Light gray background
    },
    // --- Header ---
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 10,
        paddingVertical: 10,
        backgroundColor: '#fff',
        borderBottomWidth: 1,
        borderBottomColor: '#f0f0f0',
    },
    headerIcon: {
        width: 20,
        height: 20,
        tintColor: '#34495e',
    },
    iconButton: {
        padding: 8,
    },
    headerActions: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    // --- Content ---
    content: {
        flex: 1,
        paddingHorizontal: 15,
    },
    subject: {
        fontSize: 24,
        fontWeight: '800', // Heavy weight for prominence
        color: '#2c3e50',
        marginTop: 20,
        marginBottom: 20,
    },
    // --- Info Card (New) ---
    infoCard: {
        backgroundColor: '#fff',
        borderRadius: 10,
        padding: 15,
        marginBottom: 20,
        borderWidth: 1,
        borderColor: '#f0f0f0',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 3,
        elevation: 1,
    },
    senderHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 10,
    },
    avatar: {
        width: 44, // Slightly larger avatar
        height: 44,
        borderRadius: 22,
        backgroundColor: '#007bff',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 15,
    },
    avatarText: {
        color: '#fff',
        fontSize: 20,
        fontWeight: '700',
    },
    senderInfo: {
        flex: 1,
    },
    senderName: {
        fontSize: 16,
        fontWeight: '700',
        color: '#333',
        marginBottom: 2,
    },
    recipientText: {
        fontSize: 14,
        color: '#666',
        marginRight: 5,
        display: 'inline',
    },
    emailText: {
        fontSize: 14,
        color: '#95a5a6',
        display: 'inline',
    },
    date: {
        fontSize: 13,
        color: '#999',
        textAlign: 'right', // Align date to the right inside the card
        paddingTop: 5,
        borderTopWidth: 1,
        borderTopColor: '#f7f7f7',
    },
    // --- Body ---
    bodyContainer: {
        backgroundColor: '#fff',
        padding: 15,
        borderRadius: 10,
        marginBottom: 20,
        // Add a subtle border to separate from the background
        borderWidth: 1,
        borderColor: '#f0f0f0', 
    },
    bodyText: {
        fontSize: 16,
        lineHeight: 25,
        color: '#34495e',
    },
    // --- Attachments ---
    attachmentsSection: {
        marginBottom: 30,
        paddingHorizontal: 5,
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
        padding: 12,
        backgroundColor: '#ecf0f1', // Light background for attachment item
        borderRadius: 8,
        marginBottom: 8,
    },
    attachmentName: {
        fontSize: 14,
        color: '#007bff',
        fontWeight: '500',
    },
    attachmentSize: {
        fontSize: 13,
        color: '#7f8c8d',
    },
    // --- Action Bar (Floating) ---
    actionBar: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingVertical: 10,
        paddingHorizontal: 15,
        backgroundColor: '#fff',
        borderTopWidth: 1,
        borderTopColor: '#f0f0f0',
    },
    actionButton: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        paddingHorizontal: 25,
        backgroundColor: '#ecf0f1', // Light background for less aggressive buttons
        borderRadius: 25, // Pill shape
        flex: 0.48,
        justifyContent: 'center',
    },
    actionButtonIcon: {
        width: 18,
        height: 18,
        marginRight: 8,
    },
    actionButtonText: {
        color: '#007bff',
        fontSize: 15,
        fontWeight: '600',
    },
});

export default MailDetailScreen;