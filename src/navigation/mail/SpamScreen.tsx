import React, { useState, useLayoutEffect, useMemo, useCallback } from 'react';
import { 
    View, StyleSheet, FlatList, TouchableOpacity, Image, Text,
    RefreshControl
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import SharedSearchBar from './SharedSearchBar';

// Assuming ICON_ASSETS is defined elsewhere or directly in this file
const ICON_ASSETS = {
    starFilled: require('../../../assets/star.png'),
    starOutline: require('../../../assets/star-outline.png'),
};

const SPAM_AVATAR_COLOR = '#e74c3c'; 

// --- UTILITY FUNCTIONS ---
// (Keeping the formatting utility, though its implementation might vary based on your full data)
const formatEmailTime = (dateString) => {
    if (!dateString) return "Unknown";
    try {
        const emailDate = new Date(dateString);
        const diffDays = (new Date() - emailDate) / (1000 * 60 * 60 * 24);

        if (diffDays < 1) {
            return emailDate.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true });
        } else if (diffDays < 7) {
            return emailDate.toLocaleDateString("en-US", { weekday: "short" });
        } else {
            return emailDate.toLocaleDateString("en-US", { month: "short", day: "numeric" });
        }
    } catch {
        return "Invalid Date";
    }
};

const SpamScreen = () => {
    const navigation = useNavigation();
    const route = useRoute(); // <-- Use useRoute to access parameters

    // 1. **PULL DATA FROM ROUTE PARAMS**
    // Expecting an array of pre-filtered spam mails from the calling screen.
    // Use a default empty array if no data is passed.
    const initialMails = route.params?.spamMails || []; 
    
    // [LOGGING]: Log the received spam mails
    console.log("📨 SpamScreen received mails:", initialMails);

    const [searchTerm, setSearchTerm] = useState('');
    // Initialize component state with the data passed via navigation
    const [mails, setMails] = useState(initialMails); 
    const [refreshing, setRefreshing] = useState(false);
    
    // --- Data Transformation Logic (Removed fetch API) ---
    // Note: Since the mails are passed in a filtered/transformed format from the main screen,
    // we only need the toggleStar logic and the filtering/rendering below.

    // Hide the navigation header
    useLayoutEffect(() => {
        navigation.setOptions({
            headerShown: false,
        });
    }, [navigation]);

    const toggleStar = useCallback((id) => {
        setMails(prev =>
            prev.map(mail => 
                mail.id === id ? { ...mail, isStarred: !mail.isStarred } : mail
            )
        );
    }, []);

    const filteredMails = useMemo(() => {
        if (!searchTerm) return mails;

        const lowerCaseSearchTerm = searchTerm.toLowerCase();

        return mails.filter(mail => 
            mail.sender.toLowerCase().includes(lowerCaseSearchTerm) ||
            mail.subject.toLowerCase().includes(lowerCaseSearchTerm) ||
            mail.snippet.toLowerCase().includes(lowerCaseSearchTerm)
        );
    }, [mails, searchTerm]);
    
    // 2. **REPLACE API FETCH WITH PROP-BASED LOGIC**
    // Now onRefresh should trigger the main screen to fetch new data 
    // and potentially navigate back or update this screen's parameters.
    const handleRefresh = useCallback(() => {
        setRefreshing(true);
        // *** IMPORTANT ***
        // Instead of calling an API, we need to signal the parent component (MailHomeScreen) 
        // to re-fetch and update this list. This often involves:
        // 1. Using a dedicated navigation-based event listener (like 'focus' or 'blur').
        // 2. Passing an `onRefresh` function as a route param (Cleanest approach).
        
        // For simplicity in this revised component, we'll assume a delay and then clear refreshing.
        // **In a real app, you must coordinate this with the MailHomeScreen.**
        console.log("Refreshing Spam list (triggering refresh on main screen needed).");
        setTimeout(() => setRefreshing(false), 1000); 
        
    }, []);


    const renderMailItem = ({ item }) => (
        <TouchableOpacity 
            style={styles.mailItem}
            // Ensure SpamDetails can handle the `fullData` structure
            onPress={() => navigation.navigate('SpamDetails', { mail: item })} 
        >
            {/* AVATAR COMPONENT */}
            <View style={[styles.avatar, { backgroundColor: SPAM_AVATAR_COLOR }]}>
                <Text style={styles.avatarText}>
                    {item.sender.charAt(0).toUpperCase()}
                </Text>
            </View>

            {/* MAIL CONTENT */}
            <View style={styles.mailContent}>
                <View style={styles.mailHeader}>
                    {/* Emphasize the sender for Spam */}
                    <Text style={styles.mailSender} numberOfLines={1}>{item.sender}</Text>
                    <Text style={styles.mailTime}>{item.time}</Text>
                </View>
                
                {/* Subject and Snippet */}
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

    const renderEmptyState = () => {
        // Removed loading/error state since data is passed immediately. 
        // We only check for search results or an empty folder.
        return (
            <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>
                    {searchTerm ? 'No search results found.' : 'Your Spam folder is clean!'}
                </Text>
                <Text style={styles.emptySubText}>
                    {searchTerm ? 'Try a different keyword.' : "Enjoy your spam-free environment."}
                </Text>
            </View>
        );
    };

    return (
        <View style={styles.container}>
            <SharedSearchBar 
                currentFolder="Spam"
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
                // Use the new handleRefresh function
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={handleRefresh} 
                        colors={["#e74c3c"]}
                    />
                }
            />
        </View>
    );
};

// ---------------- STYLES ---------------- (No changes)
const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#fff' },
    mailItem: { 
        flexDirection: 'row', 
        alignItems: 'center', 
        paddingVertical: 12, 
        paddingHorizontal: 15,
    },
    separator: { 
        height: 1, 
        backgroundColor: '#f0f0f0', 
        marginLeft: 70, 
    },
    avatar: {
        width: 40,
        height: 40,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 15,
        backgroundColor: SPAM_AVATAR_COLOR,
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
        marginBottom: 2,
    },
    mailSender: { 
        fontWeight: '700', 
        fontSize: 16, 
        color: SPAM_AVATAR_COLOR,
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
    starIcon: { 
        paddingLeft: 10,
        paddingRight: 5,
        alignSelf: 'center',
    },
    imageIcon: { 
        width: 20, 
        height: 20,
    },
    emptyContainer: { 
        flex: 1, 
        justifyContent: 'center', 
        alignItems: 'center', 
        paddingVertical: 50 
    },
    emptyText: { 
        fontSize: 18, 
        fontWeight: '700',
        color: '#34495e',
        marginBottom: 5
    },
    emptySubText: {
        fontSize: 14,
        color: '#7f8c8d',
        textAlign: 'center',
        paddingHorizontal: 20
    },
   
});

export default SpamScreen;