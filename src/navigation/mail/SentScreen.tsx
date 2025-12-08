import React, { useState, useLayoutEffect } from 'react';
import { View, StyleSheet, FlatList, TouchableOpacity, Image, Text } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import SharedSearchBar from './SharedSearchBar';

const ICON_ASSETS = {
    starFilled: require('../../../assets/star.png'),
    starOutline: require('../../../assets/star-outline.png'),
};

const sentMails = [
    { id: '1', subject: 'Follow-up on design', sender: 'Me', isStarred: false, snippet: 'Just checking in on the latest...', time: '9:00 AM' },
    { id: '2', subject: 'Travel Plans', sender: 'Me', isStarred: true, snippet: 'Here are the flight details...', time: 'Yesterday' },
    { id: '3', subject: 'Budget Proposal', sender: 'Me', isStarred: false, snippet: 'Attached is the Q4 budget...', time: 'Nov 30' },
    { id: '4', subject: 'Team Update', sender: 'Me', isStarred: false, snippet: 'Great work everyone on the project...', time: 'Nov 28' },
];

const SentScreen = () => {
    const navigation = useNavigation();
    const [searchTerm, setSearchTerm] = useState('');
    const [mails, setMails] = useState(sentMails);

    // Hide the navigation header
    useLayoutEffect(() => {
        navigation.setOptions({
            headerShown: false,
        });
    }, [navigation]);

    const toggleStar = (id) => {
        setMails(prev =>
            prev.map(mail => 
                mail.id === id ? { ...mail, isStarred: !mail.isStarred } : mail
            )
        );
    };

    const filteredMails = mails.filter(mail => 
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
                ListEmptyComponent={
                    <Text style={styles.emptyText}>No sent messages found</Text>
                }
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#fff' },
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
    emptyText: { textAlign: 'center', marginTop: 20, color: '#999', fontSize: 16 }
});

export default SentScreen;