import React, { useState, useEffect } from 'react';
import { View, StyleSheet, FlatList, TouchableOpacity, Image, Text } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import SharedSearchBar from './SharedSearchBar'; 

const ICON_ASSETS = {
    compose: require('../../../assets/writing.png'),
    starFilled: require('../../../assets/star_out.png'),
    starOutline: require('../../../assets/fav.png'),
};

const initialMockMails = [
    { id: '1', subject: 'Project Update', sender: 'Alice', isStarred: true, snippet: 'Hello team, the project is on track...', time: '10:30 AM', folder: 'Inbox' },
    { id: '2', subject: 'Meeting Reminder', sender: 'Calendar Bot', isStarred: false, snippet: 'Don\'t forget about the sync up...', time: 'Yesterday', folder: 'Inbox' },
    { id: '3', subject: 'Invoice #101', sender: 'Billing', isStarred: true, snippet: 'Your invoice for last month...', time: 'Nov 28', folder: 'Inbox' },
    { id: '4', subject: 'Follow-up on design', sender: 'Me', isStarred: false, snippet: 'Just checking in on the latest...', time: '9:00 AM', folder: 'Sent' },
    { id: '5', subject: 'Travel Plans', sender: 'Me', isStarred: true, snippet: 'Here are the flight details...', time: 'Yesterday', folder: 'Sent' },
    { id: '6', subject: 'Feedback on Q4', sender: 'Me', isStarred: false, snippet: 'Draft: The final report analysis...', time: '11:00 AM', folder: 'Draft' },
];

const MailHomeScreen = () => {
    const navigation = useNavigation();
    const route = useRoute();
    
    const [selectedFolder, setSelectedFolder] = useState('Inbox');
    const [searchTerm, setSearchTerm] = useState('');
    const [mails, setMails] = useState(initialMockMails);

    // Update folder when navigating back with params
    useEffect(() => {
        if (route.params?.folder) {
            setSelectedFolder(route.params.folder);
        }
    }, [route.params?.folder]);

    const toggleStar = (id) => {
        setMails(prev =>
            prev.map(mail => 
                mail.id === id ? { ...mail, isStarred: !mail.isStarred } : mail
            )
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
        <TouchableOpacity style={styles.mailItem}>
            <TouchableOpacity onPress={() => toggleStar(item.id)} style={styles.starIcon}>
                <Image
                    source={item.isStarred ? ICON_ASSETS.starFilled : ICON_ASSETS.starOutline}
                    style={[styles.imageIcon, { tintColor: item.isStarred ? '#FFC107' : '#999' }]}
                />
            </TouchableOpacity>

            <View style={styles.mailContent}>
                <View style={styles.mailHeader}>
                    <Text style={styles.mailSender}>{item.sender}</Text>
                    <Text style={styles.mailTime}>{item.time}</Text>
                </View>
                <Text style={styles.mailSubject} numberOfLines={1}>{item.subject}</Text>
                <Text style={styles.mailSnippet} numberOfLines={1}>{item.snippet}</Text>
            </View>
        </TouchableOpacity>
    );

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
    mailItem: { flexDirection: 'row', padding: 15 },
    separator: { height: 1, backgroundColor: '#eee', marginLeft: 15 },
    starIcon: { paddingRight: 15 },
    imageIcon: { width: 20, height: 20 },
    mailContent: { flex: 1 },
    mailHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 2 },
    mailSender: { fontWeight: '700', fontSize: 16, color: '#333' },
    mailTime: { fontSize: 13, color: '#999' },
    mailSubject: { fontSize: 15, fontWeight: '600', color: '#333' },
    mailSnippet: { fontSize: 14, color: '#666' },
    fabButton: {
        position: 'absolute',
        bottom: 20,
        right: 20,
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: '#007bff',
        justifyContent: 'center',
        alignItems: 'center'
    },
    fabIcon: { width: 24, height: 24, tintColor: '#fff' },
});

export default MailHomeScreen;

