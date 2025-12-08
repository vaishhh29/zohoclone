import React, { useState, useLayoutEffect } from 'react';
import { View, StyleSheet, FlatList, TouchableOpacity, Image, Text } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import SharedSearchBar from './SharedSearchBar';

const ICON_ASSETS = {
    starFilled: require('../../../assets/star.png'),
    starOutline: require('../../../assets/star-outline.png'),
};

const spamMails = [
    { id: '1', subject: 'Win a Free Prize!', sender: 'Spammer', isStarred: false, snippet: 'Click here to claim...', time: 'Nov 25' },
    { id: '2', subject: 'Urgent: Account Verification', sender: 'Phisher', isStarred: false, snippet: 'Your account needs...', time: 'Nov 20' },
];

const SpamScreen = () => {
    const navigation = useNavigation();
    const [searchTerm, setSearchTerm] = useState('');
    const [mails, setMails] = useState(spamMails);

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
});

export default SpamScreen;