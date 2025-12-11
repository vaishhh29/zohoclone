import React, { useState, useLayoutEffect, useEffect } from 'react';
import { View, StyleSheet, FlatList, TouchableOpacity, Image, Text, ActivityIndicator, RefreshControl } from 'react-native';
import { useNavigation } from '@react-navigation/native';

import { useAuth } from '../../contexts/AuthContext';
import SharedSearchBar from './SharedSearchBar';

const ICON_ASSETS = {
    starFilled: require('../../../assets/star.png'),
    starOutline: require('../../../assets/star-outline.png'),
    compose: require('../../../assets/writing.png'), 
};

// Update to the base URL that accepts a username path parameter
const SENT_API_BASE_URL = 'https://gemmiform-enforcedly-brittany.ngrok-free.dev/device/send/';

// Utility function to get a consistent color for the avatar (reused from MailHome)
const getAvatarColor = (name) => {
    if (!name) return '#cccccc';
    const charCode = name.charCodeAt(0);
    const colors = [
        '#FF5733', '#33FF57', '#3357FF', '#FF33A1', '#33FFF6',
        '#A133FF', '#FF8F33', '#5733FF', '#A1FF33'
    ];
    return colors[charCode % colors.length];
};


const SentScreen = () => {
    const navigation = useNavigation();
    
    // 🟢 Step 1: Get user and username from Auth Context
    const { user } = useAuth();
    const username = user?.username; // Assuming username is the email

    const [searchTerm, setSearchTerm] = useState('');
    const [mails, setMails] = useState([]); 
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState(null);

    useLayoutEffect(() => {
        navigation.setOptions({
            headerShown: false,
        });
    }, [navigation]);

    const formatEmailTime = (dateString) => {
        if (!dateString) return '';
        try {
            const date = new Date(dateString);
            const now = new Date();
        
            if (date.toDateString() === now.toDateString()) {
                return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
            }
            if (now.getFullYear() === date.getFullYear()) {
                return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
            }
            return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
        } catch (e) {
            return dateString.substring(0, 10); 
        }
    };

    const fetchSentEmails = async (isRefresh = false) => {
        // Prevent fetch if user is not loaded
        if (!username) {
            setLoading(false);
            return;
        }

        try {
            if (isRefresh) { setRefreshing(true); } else { setLoading(true); }
            setError(null);

            // 🟢 Step 2: Construct the API URL with the username
            const url = `${SENT_API_BASE_URL}${encodeURIComponent(username)}/`;
            console.log("Fetching sent emails for:", username);
            
            const response = await fetch(url);
            
            if (!response.ok) { throw new Error(`Failed to fetch sent emails: ${response.status}`); }

            const data = await response.json();
            
            // Your API returns an array of emails
            const emailsArray = Array.isArray(data) ? data : (Array.isArray(data.emails) ? data.emails : []);
            
            if (!emailsArray.length && data.message) {
                 // Example: API might return { message: "No sent emails found" }
                 console.warn("API message:", data.message);
            }

            const transformedMails = emailsArray.map((email, index) => {
                const recipientName = email.to_email?.split('@')[0] || 'Unknown Recipient';
                return {
                    id: email.id || String(index),
                    subject: email.subject || 'No Subject',
                    sender: 'Me',
                    recipient: recipientName,
                    fullRecipientEmail: email.to_email, 
                    isStarred: false, 
                    snippet: email.message?.substring(0, 100) || 'No preview available',
                    time: formatEmailTime(email.sent_at),
                    messageBody: email.message, 
                    fromEmail: email.from_email,
                    cc: email.cc,
                    bcc: email.bcc,
                };
            });

            setMails(transformedMails);
        } catch (err) {
            console.error('Error fetching sent emails:', err);
            setError(err.message || "An unknown error occurred.");
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    // Initial fetch, dependent on username being loaded
    useEffect(() => {
        fetchSentEmails();
    }, [username]);


    const toggleStar = (id) => {
        setMails(prevMails => 
            prevMails.map(mail => 
                mail.id === id ? { ...mail, isStarred: !mail.isStarred } : mail
            )
        );
    };

    // Memoized filter for performance
    const filteredMails = React.useMemo(() => {
        return mails.filter(mail => 
            mail.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
            mail.snippet.toLowerCase().includes(searchTerm.toLowerCase()) ||
            mail.recipient.toLowerCase().includes(searchTerm.toLowerCase()) ||
            mail.fullRecipientEmail.toLowerCase().includes(searchTerm.toLowerCase()) 
        );
    }, [mails, searchTerm]);

    const onRefresh = () => {
        fetchSentEmails(true);
    };
    
    const renderEmptyState = () => {
        if (loading) {
            return <ActivityIndicator style={styles.loading} size="large" color="#007bff" />;
        }
        
        if (error) {
            return (
                <View style={styles.emptyContainer}>
                    <Text style={styles.errorText}>Error: {error}</Text>
                    <TouchableOpacity onPress={() => fetchSentEmails()} style={styles.retryButton}>
                        <Text style={styles.retryText}>Try Again</Text>
                    </TouchableOpacity>
                </View>
            );
        }
        
        if (searchTerm) {
             return (
                <View style={styles.emptyContainer}>
                    <Text style={styles.emptyText}>No results found for "{searchTerm}"</Text>
                </View>
            );
        }
        
        return (
            <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>Your Sent folder is empty.</Text>
            </View>
        );
    };


    const renderMailItem = ({ item }) => (
        <TouchableOpacity 
            style={styles.mailItem}
            // Navigate to SentDetails, ensuring you pass necessary data
            onPress={() => navigation.navigate('sentdetails', { mail: item })}
        >
            <View style={[styles.avatar, { backgroundColor: getAvatarColor(item.recipient) }]}>
                <Text style={styles.avatarText}>
                    {item.recipient.charAt(0).toUpperCase()}
                </Text>
            </View>

            <View style={styles.mailContent}>
                <View style={styles.mailHeader}>
                    {/* Display Recipient Name (instead of Sender, which is 'Me') */}
                    <Text style={styles.mailRecipient} numberOfLines={1}>{item.recipient}</Text> 
                    <Text style={styles.mailTime}>{item.time}</Text>
                </View>
                <Text style={styles.mailSubject} numberOfLines={1}>{item.subject}</Text>
                <Text style={styles.mailSnippet} numberOfLines={1}>{item.snippet}</Text>
            </View>

            {/* Star Icon (Kept commented out for now, consistent with original) */}
            {/* <TouchableOpacity onPress={() => toggleStar(item.id)} style={styles.starIcon}>
                <Image
                    source={item.isStarred ? ICON_ASSETS.starFilled : ICON_ASSETS.starOutline}
                    style={[styles.imageIcon, { tintColor: item.isStarred ? '#FFC107' : '#d1d1d1' }]}
                />
            </TouchableOpacity> */}
        </TouchableOpacity>
    );
    

    return (
        <View style={styles.container}>
            <SharedSearchBar 
                currentFolder="Sent"
                searchTerm={searchTerm}
                onSearchChange={setSearchTerm}
            />
            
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
             {/* FAB button for consistency, though typically compose is done from Inbox */}
             <TouchableOpacity
                style={styles.fabButton}
                onPress={() => navigation.navigate("NewMail")}
            >
                <Image source={ICON_ASSETS.compose} style={styles.fabIcon} />
            </TouchableOpacity>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { 
        flex: 1, 
        backgroundColor: '#fff' 
    },
    mailItem: { 
        flexDirection: 'row', 
        alignItems: 'center', 
        paddingVertical: 12,
        paddingHorizontal: 15,
    },
    separator: { 
        height: 1, 
        backgroundColor: '#f0f0f0', 
        marginLeft: 80, 
    },
    avatar: {
        width: 40,
        height: 40,
        borderRadius: 20,
        // The color is now set dynamically in renderMailItem
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 15,
    },
    avatarText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: '600',
    },
    mailContent: { 
        flex: 1,
        justifyContent: 'center',
    },
    mailHeader: { 
        flexDirection: 'row', 
        justifyContent: 'space-between', 
        alignItems: 'baseline',
        marginBottom: 2,
    },
    mailRecipient: { 
        fontWeight: '700', 
        fontSize: 16, 
        color: '#34495e', 
        flexShrink: 1,
        marginRight: 10,
    },
    mailTime: { 
        fontSize: 12, 
        color: '#95a5a6',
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
        color: '#7f8c8d',
    },
    // ... (rest of the styles are unchanged)
    loading: {
        marginTop: 50,
    },
    emptyContainer: { 
        flex: 1, 
        justifyContent: 'center', 
        alignItems: 'center', 
        paddingVertical: 50 
    },
    emptyText: { 
        textAlign: 'center', 
        marginTop: 10, 
        color: '#999', 
        fontSize: 16 
    },
    errorText: { 
        fontSize: 16, 
        color: '#dc3545', 
        textAlign: 'center', 
        marginBottom: 15 
    },
    retryButton: { 
        backgroundColor: '#007bff', 
        paddingHorizontal: 20, 
        paddingVertical: 10, 
        borderRadius: 5 
    },
    retryText: { 
        color: '#fff', 
        fontWeight: '600' 
    },
    fabButton: {
        position: "absolute",
        bottom: 20,
        right: 20,
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: "#007bff",
        justifyContent: "center",
        alignItems: "center",
        elevation: 4, 
        shadowColor: '#000', 
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 3,
    },
    fabIcon: { width: 24, height: 24, tintColor: "#fff" },
});

export default SentScreen;