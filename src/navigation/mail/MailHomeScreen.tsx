import React, { useState, useEffect } from 'react';
import { View, StyleSheet, FlatList, TouchableOpacity, Image, Text, ActivityIndicator, RefreshControl, Alert } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import SharedSearchBar from './SharedSearchBar'; 

const ICON_ASSETS = {
    compose: require('../../../assets/writing.png'),
    starFilled: require('../../../assets/star_out.png'),
    starOutline: require('../../../assets/fav.png'),
    trash: require('../../../assets/trash.png'), // Assuming this path is correct
};

const INBOX_API_URL = 'https://aura-haustorial-elayne.ngrok-free.dev/device/inbox/';

// Simple utility to generate a consistent, pleasant color based on the initial
const getAvatarColor = (name) => {
    if (!name) return '#cccccc';
    const charCode = name.charCodeAt(0);
    const colors = [
        '#FF5733', '#33FF57', '#3357FF', '#FF33A1', '#33FFF6', 
        '#A133FF', '#FF8F33', '#33FF8F', '#5733FF', '#A1FF33'
    ];
    return colors[charCode % colors.length];
};

const MailHomeScreen = () => {
    const navigation = useNavigation();
    const route = useRoute();
    
    const [selectedFolder, setSelectedFolder] = useState('Inbox');
    const [searchTerm, setSearchTerm] = useState('');
    const [mails, setMails] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState(null);

    // Update folder when navigating back with params
    useEffect(() => {
        if (route.params?.folder) {
            setSelectedFolder(route.params.folder);
        }
    }, [route.params?.folder]);

    // Fetch emails from IMAP backend
    const fetchEmails = async (isRefresh = false) => {
        try {
            if (isRefresh) {
                setRefreshing(true);
            } else {
                setLoading(true);
            }
            setError(null);

            const response = await fetch(INBOX_API_URL);
            
            if (!response.ok) {
                throw new Error(`Failed to fetch emails: ${response.status}`);
            }

            const data = await response.json();
            
            let emailsArray = [];
            if (data.status === 'success' && data.emails && Array.isArray(data.emails)) {
                emailsArray = data.emails;
            } else if (Array.isArray(data)) {
                emailsArray = data;
            } else {
                throw new Error('Invalid response format from server');
            }

            // Transform API data to match our mail format
            const transformedMails = emailsArray.map((email, index) => {
                let senderName = 'Unknown Sender';
                let senderEmail = '';
                
                if (email.from && Array.isArray(email.from) && email.from.length > 0) {
                    if (Array.isArray(email.from[0]) && email.from[0].length > 0) {
                        // Use the name if available, otherwise use the part before @ in email
                        senderName = email.from[0][0] || email.from[0][1]?.split('@')[0] || 'Unknown Sender';
                        senderEmail = email.from[0][1] || '';
                    }
                }

                return {
                    id: email.uid || email.id || String(index),
                    subject: email.subject || 'No Subject',
                    sender: senderName,
                    senderEmail: senderEmail,
                    isStarred: email.starred || false,
                    snippet: email.text?.substring(0, 100) || email.body?.substring(0, 100) || 'No preview available',
                    time: formatEmailTime(email.date),
                    folder: email.folder || 'Inbox',
                    fullData: email, // Keep original data for detail view
                };
            });

            setMails(transformedMails);
        } catch (err) {
            console.error('Error fetching emails:', err);
            setError(err.message);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    // Format email time/date (Keeping your existing logic)
    const formatEmailTime = (dateString) => {
        if (!dateString) return 'Unknown';
        // ... (your existing date formatting logic) ...
         try {
             const emailDate = new Date(dateString);
             const now = new Date();
             const diffMs = now - emailDate;
             const diffHours = diffMs / (1000 * 60 * 60);
             const diffDays = diffMs / (1000 * 60 * 60 * 24);

             if (diffHours < 24) {
                 // Today - show time
                 return emailDate.toLocaleTimeString('en-US', { 
                     hour: 'numeric', 
                     minute: '2-digit',
                     hour12: true 
                 });
             } else if (diffDays < 2) {
                 // Yesterday
                 return 'Yesterday';
             } else if (diffDays < 7) {
                 // This week - show day name
                 return emailDate.toLocaleDateString('en-US', { weekday: 'short' });
             } else {
                 // Older - show date
                 return emailDate.toLocaleDateString('en-US', { 
                     month: 'short', 
                     day: 'numeric' 
                 });
             }
         } catch (error) {
             return dateString;
         }
    };

    // Initial fetch
    useEffect(() => {
        fetchEmails();
    }, []);

    // Refresh on pull-to-refresh
    const onRefresh = () => {
        fetchEmails(true);
    };

    const toggleStar = (id) => {
        setMails(prev =>
            prev.map(mail => 
                mail.id === id ? { ...mail, isStarred: !mail.isStarred } : mail
            )
        );
        // TODO: Call API to update starred status on server
    };

    // 🌟 NEW: Handle mail deletion
    const handleDeleteMail = (id, subject) => {
        Alert.alert(
            "Delete Email",
            `Are you sure you want to delete "${subject}"?`,
            [
                {
                    text: "Cancel",
                    style: "cancel"
                },
                { 
                    text: "Delete", 
                    onPress: () => {
                        // Optimistically remove from list
                        setMails(prev => prev.filter(mail => mail.id !== id));
                        // TODO: Call API to delete the email from the server
                        console.log(`Deleting mail ID: ${id}`);
                    },
                    style: 'destructive'
                }
            ]
        );
    };

    const filteredMails = mails
        .filter(mail => mail.folder === selectedFolder)
        .filter(mail => 
            mail.sender.toLowerCase().includes(searchTerm.toLowerCase()) ||
            mail.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
            mail.snippet.toLowerCase().includes(searchTerm.toLowerCase())
        );

    const renderMailItem = ({ item }) => (
        <TouchableOpacity 
            style={styles.mailItem}
            onPress={() => navigation.navigate('MailDetail', { mail: item })}
        >
            {/* 1. Avatar (Initial Circle) */}
            <View style={[styles.avatar, { backgroundColor: getAvatarColor(item.sender) }]}>
                <Text style={styles.avatarText}>
                    {item.sender.charAt(0).toUpperCase()}
                </Text>
            </View>

            {/* 2. Mail Content */}
            <View style={styles.mailContent}>
                <View style={styles.mailHeader}>
                    <Text style={styles.mailSender} numberOfLines={1}>{item.sender}</Text>
                    <Text style={styles.mailTime}>{item.time}</Text>
                </View>
                <Text style={styles.mailSubject} numberOfLines={1}>{item.subject}</Text>
                <Text style={styles.mailSnippet} numberOfLines={1}>{item.snippet}</Text>
            </View>

            {/* 3. Actions (Star + Trash) */}
            <View style={styles.mailActions}>
              

                {/* Star Icon */}
                <TouchableOpacity onPress={() => toggleStar(item.id)} style={styles.actionButton}>
                    <Image
                        source={item.isStarred ? ICON_ASSETS.starFilled : ICON_ASSETS.starOutline}
                        style={[styles.imageIcon, { tintColor: item.isStarred ? '#FFC107' : '#d1d1d1' }]}
                    />
                </TouchableOpacity>
                  {/* Trash Icon */}
                <TouchableOpacity 
                    onPress={() => handleDeleteMail(item.id, item.subject)} 
                    style={styles.actionButton}
                >
                    <Image
                        source={ICON_ASSETS.trash}
                        style={[styles.imageIcon, styles.trashIcon]}
                    />
                </TouchableOpacity>
            </View>
        </TouchableOpacity>
    );

    const renderEmptyState = () => {
        // ... (Your existing empty state logic) ...
        if (loading) {
            return (
                <View style={styles.emptyContainer}>
                    <ActivityIndicator size="large" color="#007bff" />
                    <Text style={styles.emptyText}>Loading emails...</Text>
                </View>
            );
        }

        if (error) {
            return (
                <View style={styles.emptyContainer}>
                    <Text style={styles.errorText}>Error: {error}</Text>
                    <TouchableOpacity 
                        style={styles.retryButton}
                        onPress={() => fetchEmails()}
                    >
                        <Text style={styles.retryText}>Retry</Text>
                    </TouchableOpacity>
                </View>
            );
        }

        return (
            <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>No emails in {selectedFolder}</Text>
            </View>
        );
    };

    return (
        <View style={styles.container}>
            {/* Shared Header Component */}
            <SharedSearchBar
                currentFolder={selectedFolder}
                searchTerm={searchTerm}
                onSearchChange={setSearchTerm}
            />
            
            {/* Mail List */}
            <FlatList
                data={filteredMails}
                renderItem={renderMailItem}
                keyExtractor={item => item.id}
                ItemSeparatorComponent={() => <View style={styles.separator} />}
                contentContainerStyle={{ paddingBottom: 80 }}
                ListEmptyComponent={renderEmptyState}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        colors={['#007bff']}
                        tintColor="#007bff"
                    />
                }
            />

            {/* FAB → New Mail */}
            <TouchableOpacity 
                style={styles.fabButton} 
                onPress={() => navigation.navigate('NewMail')}
            >
                <Image source={ICON_ASSETS.compose} style={styles.fabIcon} />
            </TouchableOpacity>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { 
        flex: 1, 
        backgroundColor: "#fff" 
    },
    // --- Mail Item ---
    mailItem: { 
        flexDirection: 'row', 
        alignItems: 'center', // Align items vertically
        paddingVertical: 12, // Increased vertical padding
        paddingHorizontal: 15,
    },
    separator: { 
        height: 1, 
        backgroundColor: '#f0f0f0', // Lighter separator
        marginLeft: 70, // Start separator after the avatar
    },
    
    // --- Avatar (New Styles) ---
    avatar: {
        width: 40,
        height: 40,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 15,
    },
    avatarText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: '600',
    },

    // --- Content ---
    mailContent: { 
        flex: 1,
        justifyContent: 'center',
    },
    mailHeader: { 
        flexDirection: 'row', 
        justifyContent: 'space-between', 
        alignItems: 'baseline', // Align time and sender baseline
        marginBottom: 2,
    },
    mailSender: { 
        fontWeight: '700', // Highlight sender
        fontSize: 16, 
        color: '#34495e',
        flexShrink: 1,
        marginRight: 10,
    },
    mailTime: { 
        fontSize: 12, 
        color: '#95a5a6', // Subtle time
        fontWeight: '500',
    },
    mailSubject: { 
        fontSize: 15, 
        fontWeight: '600', 
        color: '#34495e',
        marginBottom: 2,
    },
    mailSnippet: { 
        fontSize: 14, 
        color: '#7f8c8d', // Muted snippet
    },
    
    // 🌟 NEW: Mail Actions Container
    mailActions: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingLeft: 10,
    },
    // Renamed and adjusted style for action buttons
    actionButton: {
        paddingHorizontal: 5,
        paddingVertical: 5,
    },
    // --- Icon Styles ---
    imageIcon: { 
        width: 20, 
        height: 20,
    },
    trashIcon: {
        tintColor: '#95a5a6', // Subtle gray tint for trash
    },

    // --- FAB & Empty States (Existing Styles) ---
    fabButton: {
        position: 'absolute',
        bottom: 20,
        right: 20,
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: '#007bff',
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 5,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
    },
    fabIcon: { width: 24, height: 24, tintColor: '#fff' },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: 50,
    },
    emptyText: {
        fontSize: 16,
        color: '#999',
        marginTop: 10,
    },
    errorText: {
        fontSize: 16,
        color: '#dc3545',
        textAlign: 'center',
        marginBottom: 15,
    },
    retryButton: {
        backgroundColor: '#007bff',
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderRadius: 5,
    },
    retryText: {
        color: '#fff',
        fontWeight: '600',
    },
});

export default MailHomeScreen;