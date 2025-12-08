import React, { useState, useLayoutEffect, useEffect } from 'react';
import { View, StyleSheet, FlatList, TouchableOpacity, Image, Text, ActivityIndicator, RefreshControl } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import SharedSearchBar from './SharedSearchBar';

const ICON_ASSETS = {
    starFilled: require('../../../assets/star.png'),
    starOutline: require('../../../assets/star-outline.png'),
};

const SENT_API_URL = 'https://aura-haustorial-elayne.ngrok-free.dev/device/sent/';

const SentScreen = () => {
    const navigation = useNavigation();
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
            
            // Check if today
            if (date.toDateString() === now.toDateString()) {
                return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
            }
            // Check if within the last year, return Month Day
            if (now.getFullYear() === date.getFullYear()) {
                return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
            }
            // Otherwise, return full year/date
            return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
        } catch (e) {
            return dateString.substring(0, 10); // Fallback
        }
    };

    const fetchSentEmails = async (isRefresh = false) => {
        try {
            if (isRefresh) { setRefreshing(true); } else { setLoading(true); }
            setError(null);

            const response = await fetch(SENT_API_URL);
            
            if (!response.ok) { throw new Error(`Failed to fetch sent emails: ${response.status}`); }

            const data = await response.json();
            
            if (!Array.isArray(data)) { throw new Error('Invalid response format: Expected an array.'); }

            const transformedMails = data.map((email, index) => {
                const recipientName = email.to_email?.split('@')[0] || 'Unknown';
                return {
                    id: email.id || String(index),
                    subject: email.subject || 'No Subject',
                    sender: 'Me',
                    recipient: recipientName,
                    fullRecipientEmail: email.to_email, // Store full email for detail screen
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
            setError(err.message);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };
    
    const toggleStar = (id) => {
        // Optimistic UI update
        setMails(prevMails => 
            prevMails.map(mail => 
                mail.id === id ? { ...mail, isStarred: !mail.isStarred } : mail
            )
        );
        // TODO: Call API to update starred status
    };

    const filteredMails = mails.filter(mail => 
        mail.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
        mail.snippet.toLowerCase().includes(searchTerm.toLowerCase()) ||
        mail.recipient.toLowerCase().includes(searchTerm.toLowerCase()) ||
        mail.fullRecipientEmail.toLowerCase().includes(searchTerm.toLowerCase()) // Search full email
    );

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
            onPress={() => navigation.navigate('sentdetails', { mail: item })}
        >
            {/* Avatar/Initial */}
            <View style={styles.avatar}>
                <Text style={styles.avatarText}>
                    {item.recipient.charAt(0).toUpperCase()}
                </Text>
            </View>

            <View style={styles.mailContent}>
                <View style={styles.mailHeader}>
                    {/* Recipient is the most important info in Sent folder */}
                    <Text style={styles.mailRecipient} numberOfLines={1}>{item.recipient}</Text> 
                    <Text style={styles.mailTime}>{item.time}</Text>
                </View>
                <Text style={styles.mailSubject} numberOfLines={1}>{item.subject}</Text>
                <Text style={styles.mailSnippet} numberOfLines={1}>{item.snippet}</Text>
            </View>

            {/* Star Icon */}
            <TouchableOpacity onPress={() => toggleStar(item.id)} style={styles.starIcon}>
                <Image
                    source={item.isStarred ? ICON_ASSETS.starFilled : ICON_ASSETS.starOutline}
                    style={[styles.imageIcon, { tintColor: item.isStarred ? '#FFC107' : '#d1d1d1' }]}
                />
            </TouchableOpacity>
        </TouchableOpacity>
    );
    
    useEffect(() => {
        fetchSentEmails();
    }, []);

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
        </View>
    );
};

const styles = StyleSheet.create({
    container: { 
        flex: 1, 
        backgroundColor: '#fff' 
    },
    // --- Mail Item ---
    mailItem: { 
        flexDirection: 'row', 
        alignItems: 'center', // Align everything vertically
        paddingVertical: 12, // Increased vertical padding
        paddingHorizontal: 15,
    },
    separator: { 
        height: 1, 
        backgroundColor: '#f0f0f0', // Lighter separator
        marginLeft: 80, // Separator starts after the avatar
    },
    
    // --- Avatar ---
    avatar: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#007bff', // Primary blue color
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
        alignItems: 'baseline',
        marginBottom: 2,
    },
    // FIX: Highlight recipient in Sent folder
    mailRecipient: { 
        fontWeight: '700', // Bold recipient name
        fontSize: 16, 
        color: '#34495e', // Darker text
        flexShrink: 1,
        marginRight: 10,
    },
    mailTime: { 
        fontSize: 12, 
        color: '#95a5a6', // Subtle gray time
        fontWeight: '500',
    },
    mailSubject: { 
        fontSize: 15, 
        fontWeight: '600', // Medium bold subject
        color: '#34495e',
        marginBottom: 2,
    },
    mailSnippet: { 
        fontSize: 14, 
        color: '#7f8c8d', // Muted snippet text
    },

    // --- Star Icon ---
    starIcon: { 
        paddingLeft: 10,
        paddingRight: 5,
        alignSelf: 'center',
    },
    imageIcon: { 
        width: 20, 
        height: 20,
    },
    
    // --- Empty/Error States ---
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
});

export default SentScreen;