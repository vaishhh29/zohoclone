import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { 
    View, StyleSheet, FlatList, TouchableOpacity, Image, Text,
    ActivityIndicator, RefreshControl, Alert 
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';

import { useAuth } from '../../contexts/AuthContext';
import SharedSearchBar from './SharedSearchBar'; 

// --- CONSTANTS ---
const ICON_ASSETS = {
    compose: require('../../../assets/writing.png'),
};

const INBOX_API_URL = 'https://gemmiform-enforcedly-brittany.ngrok-free.dev/device/inbox/';

// 🟢 SPAM FILTERING RULE DEFINITION
const SPAM_KEYWORDS = [
    "lottery", "winner", "prize", "free", "claim", "urgent",
    "click here", "offer", "win", "crypto", "investment",
    "guaranteed", "gift", "credit card", "discount", "bonus" 
];

// --- UTILITY FUNCTIONS ---

const getAvatarColor = (name) => {
    if (!name) return '#cccccc';
    const charCode = name.charCodeAt(0);
    const colors = [
        '#FF5733', '#33FF57', '#3357FF', '#FF33A1', '#33FFF6',
        '#A133FF', '#FF8F33', '#5733FF', '#A1FF33'
    ];
    return colors[charCode % colors.length];
};

const formatEmailTime = (dateString) => {
    if (!dateString) return "Unknown";
    try {
        const emailDate = new Date(dateString);
        const now = new Date();
        const diffHours = (now - emailDate) / (1000 * 60 * 60);
        const diffDays = diffHours / 24;

        if (diffHours < 24) {
            return emailDate.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true });
        } else if (diffDays < 2) return "Yesterday";
        else if (diffDays < 7)
            return emailDate.toLocaleDateString("en-US", { weekday: "short" });
        else
            return emailDate.toLocaleDateString("en-US", { month: "short", day: "numeric" });
    } catch {
        return dateString;
    }
};

/**
 * 🟢 UTILITY: Check if an email is spam based on keywords
 */
const isSpam = (email) => {
    const subject = email.subject?.toLowerCase() || "";
    const snippet = email.text?.toLowerCase() || ""; 
    
    return SPAM_KEYWORDS.some(keyword => 
        subject.includes(keyword) || snippet.includes(keyword)
    );
};


const MailHomeScreen = () => {
    const navigation = useNavigation();
    const route = useRoute();
    
    // Get user from context
    const { user } = useAuth(); 
    const username = user?.username || ""; 

    console.log("📌 MailHome Loaded for:", username); 

    const [selectedFolder, setSelectedFolder] = useState('Inbox');
    const [searchTerm, setSearchTerm] = useState('');
    const [mails, setMails] = useState([]); // Stores ALL mails
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState(null);

    // 1. Update folder selection from Navigation Params (from SharedSearchBar)
    useEffect(() => {
        if (route.params?.folder) {
            setSelectedFolder(route.params.folder);
        }
    }, [route.params?.folder]);

    // 2. Fetch Emails Function
    const fetchEmails = useCallback(async (isRefresh = false) => {
        if (!username) {
            setLoading(false);
            return;
        }
        
        try {
            if (isRefresh) setRefreshing(true);
            else setLoading(true);

            setError(null);

            const url = `${INBOX_API_URL}${encodeURIComponent(username)}/`;
            console.log("📩 Fetching emails...", url);

            const response = await fetch(url);
            if (!response.ok) throw new Error(`Failed to fetch emails: ${response.status}`);

            const data = await response.json();
            
            const emailsArray = Array.isArray(data.emails) ? data.emails : (Array.isArray(data) ? data : []);

            const transformed = emailsArray.map((email, index) => {
                let senderName = "Unknown Sender";
                let senderEmail = "";

                // Sender extraction logic
                if (email.from && Array.isArray(email.from) && email.from[0]) {
                    const fromEntry = email.from[0];
                    if (Array.isArray(fromEntry) && fromEntry.length >= 2) {
                        senderName = fromEntry[0] || fromEntry[1]?.split('@')[0] || "Unknown";
                        senderEmail = fromEntry[1];
                    } else if (typeof fromEntry === 'object' && fromEntry.email) {
                        senderEmail = fromEntry.email;
                        senderName = senderEmail.split('@')[0];
                    }
                }

                // 🟢 SPAM LOGIC: Force folder to 'Spam' if keywords match
                const detectedFolder = isSpam(email) ? "Spam" : (email.folder || "Inbox");

                return {
                    id: email.uid || index.toString(),
                    subject: email.subject || "No Subject",
                    sender: senderName,
                    senderEmail: senderEmail,
                    isStarred: email.starred || false,
                    snippet: email.text?.substring(0, 100) || "No preview",
                    time: formatEmailTime(email.date),
                    folder: detectedFolder, // 'Inbox' or 'Spam'
                    fullData: email
                };
            });

            setMails(transformed);
        } catch (err) {
            console.error("❌ Fetch error:", err);
            setError(err.message);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [username]);

    // Initial Fetch
    useEffect(() => {
        fetchEmails();
    }, [fetchEmails]); 

    const onRefresh = () => fetchEmails(true);

    // 3. 🟢 ORGANIZE MAILS BY FOLDER
    // This splits the main array into { Inbox: [...], Spam: [...] }
    const allMailsByFolder = useMemo(() => {
        return mails.reduce((acc, mail) => {
            const folder = mail.folder;
            if (!acc[folder]) {
                acc[folder] = [];
            }
            acc[folder].push(mail);
            return acc;
        }, { Inbox: [], Spam: [] });
    }, [mails]);

    // 4. 🟢 AUTOMATIC REDIRECTION TO SPAM SCREEN
    // If the user selected 'Spam', and we have finished loading, redirect to SpamScreen with data.
    useEffect(() => {
        if (selectedFolder === 'Spam' && !loading && !refreshing) {
            const spamData = allMailsByFolder.Spam || [];
            console.log(`🚀 Redirecting to SpamScreen with ${spamData.length} items`);
            
            // Navigate to the 'Spam' route (which renders SpamScreen.js)
            // Passing the filtered data as 'spamMails'
            navigation.navigate('Spam', { spamMails: spamData });
            
            // Reset local folder selection to Inbox so this screen doesn't get stuck
            setSelectedFolder('Inbox');
        }
    }, [selectedFolder, allMailsByFolder, loading, refreshing, navigation]);


    // 5. Filter for Current View (Inbox only, since Spam redirects)
    const filteredMails = useMemo(() => {
        // If we are waiting to redirect to Spam, show nothing or loading
        if (selectedFolder === 'Spam') return [];

        // Otherwise show the current folder (usually Inbox)
        const currentList = allMailsByFolder[selectedFolder] || [];

        return currentList.filter(
            (mail) =>
                mail.sender.toLowerCase().includes(searchTerm.toLowerCase()) ||
                mail.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
                mail.snippet.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }, [allMailsByFolder, selectedFolder, searchTerm]);

    // --- RENDER MAIL ITEM ---
    const renderMailItem = ({ item }) => (
        <TouchableOpacity
            style={styles.mailItem}
            onPress={() => navigation.navigate("MailDetail", { mail: item, folder: selectedFolder })}
        >
            <View
                style={[
                    styles.avatar,
                    { backgroundColor: getAvatarColor(item.sender) },
                ]}
            >
                <Text style={styles.avatarText}>
                    {item.sender.charAt(0).toUpperCase()}
                </Text>
            </View>

            <View style={styles.mailContent}>
                <View style={styles.mailHeader}>
                    <Text style={styles.mailSender} numberOfLines={1}>
                        {item.sender}
                    </Text>
                    <Text style={styles.mailTime}>{item.time}</Text>
                </View>

                <Text style={styles.mailSubject} numberOfLines={1}>
                    {item.subject}
                </Text>
                <Text style={styles.mailSnippet} numberOfLines={1}>
                    {item.snippet}
                </Text>
            </View>
        </TouchableOpacity>
    );

    // --- RENDER EMPTY STATE ---
    const renderEmptyState = () => {
        if (loading)
            return (
                <View style={styles.emptyContainer}>
                    <ActivityIndicator size="large" color="#007bff" />
                    <Text style={styles.emptyText}>Loading emails...</Text>
                </View>
            );

        if (selectedFolder === 'Spam') {
             return <View />; // Don't show "No emails" while redirecting
        }

        return (
            <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>No emails in {selectedFolder}</Text>
            </View>
        );
    };

    return (
        <View style={styles.container}>
            <SharedSearchBar
                currentFolder={selectedFolder === 'Spam' ? 'Inbox' : selectedFolder} // Visually keep it Inbox while redirecting
                searchTerm={searchTerm}
                onSearchChange={setSearchTerm}
            />

            <FlatList
                data={filteredMails}
                renderItem={renderMailItem}
                keyExtractor={(item) => item.id}
                ItemSeparatorComponent={() => (
                    <View style={styles.separator} />
                )}
                ListEmptyComponent={renderEmptyState}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        colors={["#007bff"]}
                    />
                }
            />

            <TouchableOpacity
                style={styles.fabButton}
                onPress={() => navigation.navigate("NewMail", { username })}
            >
                <Image source={ICON_ASSETS.compose} style={styles.fabIcon} />
            </TouchableOpacity>
        </View>
    );
};

// ---------------- STYLES ----------------
const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: "#fff" },
    mailItem: {
        flexDirection: "row",
        alignItems: "center",
        paddingVertical: 12,
        paddingHorizontal: 15,
    },
    separator: { height: 1, backgroundColor: "#f0f0f0", marginLeft: 70 },
    avatar: {
        width: 40,
        height: 40,
        borderRadius: 20,
        justifyContent: "center",
        alignItems: "center",
        marginRight: 15,
    },
    avatarText: { color: "#fff", fontSize: 18, fontWeight: "600" },
    mailContent: { flex: 1 },
    mailHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginBottom: 2,
    },
    mailSender: { fontWeight: "700", fontSize: 16, color: "#34495e" },
    mailTime: { fontSize: 12, color: "#95a5a6" },
    mailSubject: { fontSize: 15, fontWeight: "600", color: "#34495e" },
    mailSnippet: { fontSize: 14, color: "#7f8c8d" },
    emptyContainer: {
        flex: 1,
        alignItems: "center",
        marginTop: 50,
    },
    emptyText: { fontSize: 16, color: "#999", marginTop: 10 },
    retryButton: {
        backgroundColor: "#007bff",
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderRadius: 5,
        marginTop: 10,
    },
    retryText: { color: "#fff", fontWeight: "600" },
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

export default MailHomeScreen;