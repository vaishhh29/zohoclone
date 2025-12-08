
import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { useNavigation } from '@react-navigation/native';

const ICON_ASSETS = {
    menu: require('../../../assets/menu-bar.png'),
    avatar: require('../../../assets/contact.png'),
    Inbox: require('../../../assets/mail.png'),
    Sent: require('../../../assets/send.png'),
    Draft: require('../../../assets/text-editor.png'),
    Spam: require('../../../assets/circle.png'),
    Trash: require('../../../assets/trash.png'),
    Group: require('../../../assets/contact.png'),
    Tags: require('../../../assets/ribbon.png'),
    FollowUp: require('../../../assets/ribbon.png'),
};

const mailOptions = [
    { key: 'Inbox', label: 'Inbox', screen: 'MailHome' },
    { key: 'Sent', label: 'Sent', screen: 'Sent' },
    { key: 'Draft', label: 'Draft', screen: 'Draft' },
    { key: 'Spam', label: 'Spam', screen: 'Spam' },
    { key: 'Trash', label: 'Trash', screen: 'Trash' },
    { key: 'Group', label: 'Group', screen: 'Group' },
    { key: 'Tags', label: 'Tags', screen: 'MailHome' },
    { key: 'FollowUp', label: 'Follow Up', screen: 'MailHome' },
];

const SharedSearchBar = ({ currentFolder, searchTerm, onSearchChange }) => {
    const navigation = useNavigation();
    const [dropdownVisible, setDropdownVisible] = useState(false);

    const handleSelectFolder = (option) => {
        setDropdownVisible(false);
        
        if (option.screen === 'MailHome') {
            // Navigate to MailHome with the folder parameter
            navigation.navigate('MailHome', { folder: option.key });
        } else {
            // Navigate to specific screens
            navigation.navigate(option.screen);
        }
    };

    return (
        <>
            {/* Top Bar (Search + Avatar) */}
            <View style={styles.topBar}>
                {/* Search Bar Container (Menu Icon + Input) */}
                <View style={styles.searchBarContainer}>
                    <TouchableOpacity 
                        onPress={() => setDropdownVisible(!dropdownVisible)} 
                        style={styles.menuIconWrapper}
                    >
                        <Image source={ICON_ASSETS.menu} style={styles.menuIcon} />
                    </TouchableOpacity>
                    <TextInput 
                        style={styles.searchInput}
                        placeholder="Search in emails"
                        placeholderTextColor="#666"
                        value={searchTerm}
                        onChangeText={onSearchChange}
                    />
                </View>

                {/* Avatar Icon */}
                <TouchableOpacity style={styles.avatarWrapper}>
                    <Image source={ICON_ASSETS.avatar} style={styles.avatarIcon} />
                </TouchableOpacity>
            </View>

            {/* Folder Name */}
            <Text style={styles.folderHeader}>{currentFolder}</Text>

            {/* Dropdown Menu */}
            {dropdownVisible && (
                <View style={styles.dropdownMenu}>
                    {mailOptions.map(option => (
                        <TouchableOpacity
                            key={option.key}
                            style={styles.dropdownItem}
                            onPress={() => handleSelectFolder(option)}
                        >
                            <Image source={ICON_ASSETS[option.key]} style={styles.dropdownIcon} />
                            <Text style={styles.dropdownText}>{option.label}</Text>
                        </TouchableOpacity>
                    ))}
                </View>
            )}
        </>
    );
};

const styles = StyleSheet.create({
    topBar: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 15,
        paddingVertical: 10,
        backgroundColor: '#fff',
    },
    searchBarContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
        backgroundColor: '#f0f0f0',
        borderRadius: 25,
        height: 45,
        paddingHorizontal: 5,
        marginRight: 10,
    },
    menuIconWrapper: {
        padding: 10,
    },
    menuIcon: { 
        width: 20, 
        height: 20, 
        tintColor: '#333' 
    },
    searchInput: {
        flex: 1,
        fontSize: 16,
        paddingVertical: 5,
        paddingLeft: 5,
    },
    avatarWrapper: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#ccc',
        justifyContent: 'center',
        alignItems: 'center',
        overflow: 'hidden',
    },
    avatarIcon: {
        width: 25,
        height: 25,
        tintColor: '#555',
        resizeMode: 'contain',
    },
    folderHeader: { 
        alignSelf: 'flex-start',
        fontSize: 20, 
        fontWeight: '600', 
        color: '#888',
        marginBottom: 10,
        marginHorizontal: 15,
        backgroundColor: '#fff',
    },
    dropdownMenu: {
        position: 'absolute',
        top: 60,
        left: 15,
        width: 200, 
        backgroundColor: '#fff',
        borderRadius: 8,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 5,
        paddingVertical: 8,
        zIndex: 50,
    },
    dropdownItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 15,
        paddingVertical: 12,
    },
    dropdownIcon: { width: 20, height: 20, tintColor: '#007bff' },
    dropdownText: { marginLeft: 15, fontSize: 16, color: '#333' },
});

export default SharedSearchBar;