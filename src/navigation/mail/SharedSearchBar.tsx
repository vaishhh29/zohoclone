import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { useNavigation } from '@react-navigation/native';

// --- Placeholder for current user's data ---
// We've added a profilePicUrl field.
const currentUser = {
    name: 'Sales', // Name derived from email for initial fallback
    email: 'sales@msrautomation.com',
    // CHANGE THIS TO YOUR ACTUAL IMAGE URL if available, otherwise set to null or undefined.
    // Example: profilePicUrl: 'https://i.pravatar.cc/150?img=10',
    profilePicUrl: null, // Currently set to null to demonstrate the initial fallback
};
// ------------------------------------------

const ICON_ASSETS = {
    menu: require('../../../assets/menu-bar.png'),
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

// Utility function to generate a consistent color based on a name (for avatar background)
const getAvatarColor = (name) => {
    if (!name) return '#cccccc';
    const charCode = name.charCodeAt(0);
    const colors = [
        '#FF5733', '#33FF57', '#3357FF', '#FF33A1', '#33FFF6', 
        '#A133FF', '#FF8F33', '#33FF8F', '#5733FF', '#A1FF33'
    ];
    return colors[charCode % colors.length];
};

// Component that handles the conditional rendering of the Avatar (Image or Text Initial)
const UserAvatar = ({ user }) => {
    const hasProfilePic = user.profilePicUrl && user.profilePicUrl.length > 0;

    // Logic to get the initial and color for the fallback
    let nameForInitial = user.name;
    if (nameForInitial === 'Sales' && user.email) {
        nameForInitial = user.email.split('@')[0];
    }
    const userInitial = nameForInitial.charAt(0).toUpperCase();
    const userAvatarColor = getAvatarColor(nameForInitial);

    return (
        <TouchableOpacity style={styles.avatarWrapper}>
            {hasProfilePic ? (
                // 1. Render the Image if profilePicUrl is available
                <Image 
                    source={{ uri: user.profilePicUrl }} 
                    style={styles.avatarImage} 
                />
            ) : (
                // 2. Render the Initial Text as fallback
                <View style={[styles.avatarInitialContainer, { backgroundColor: userAvatarColor }]}>
                    <Text style={styles.avatarText}>{userInitial}</Text>
                </View>
            )}
        </TouchableOpacity>
    );
};


const SharedSearchBar = ({ currentFolder, searchTerm, onSearchChange }) => {
    const navigation = useNavigation();
    const [dropdownVisible, setDropdownVisible] = useState(false);

    const handleSelectFolder = (option) => {
        setDropdownVisible(false);
        
        if (option.screen === 'MailHome') {
            navigation.navigate('MailHome', { folder: option.key });
        } else {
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

                {/* Avatar Initial/Image Component */}
                <UserAvatar user={currentUser} />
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
                            <Image 
                                source={ICON_ASSETS[option.key]} 
                                style={[
                                    styles.dropdownIcon, 
                                    currentFolder === option.key && styles.activeDropdownIcon
                                ]} 
                            />
                            <Text 
                                style={[
                                    styles.dropdownText,
                                    currentFolder === option.key && styles.activeDropdownText
                                ]}
                            >
                                {option.label}
                            </Text>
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
        paddingTop: 10,
        paddingBottom: 5,
        backgroundColor: '#fff',
    },
    searchBarContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
        backgroundColor: '#f0f0f0',
        borderRadius: 25,
        height: 48,
        paddingHorizontal: 5,
        marginRight: 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 1,
    },
    menuIconWrapper: {
        padding: 10,
    },
    menuIcon: { 
        width: 22,
        height: 22, 
        tintColor: '#555' 
    },
    searchInput: {
        flex: 1,
        fontSize: 16,
        paddingVertical: 5,
        paddingLeft: 5,
    },
    // --- Avatar Styles (Image/Initial) ---
    avatarWrapper: {
        width: 40,
        height: 40,
        borderRadius: 20,
    },
    avatarImage: {
        width: '100%',
        height: '100%',
        borderRadius: 20, // Make the network image circular
        resizeMode: 'cover',
    },
    avatarInitialContainer: {
        width: '100%',
        height: '100%',
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
    },
    avatarText: {
        fontSize: 18,
        fontWeight: '600',
        color: '#fff',
    },
    // -------------------------------------
    folderHeader: { 
        alignSelf: 'flex-start',
        fontSize: 22,
        fontWeight: '700',
        color: '#34495e',
        marginBottom: 10,
        marginTop: 5,
        marginHorizontal: 15,
        backgroundColor: '#fff',
    },
    dropdownMenu: {
        position: 'absolute',
        top: 65,
        left: 15,
        width: 200, 
        backgroundColor: '#fff',
        borderRadius: 8,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 5,
        elevation: 8,
        paddingVertical: 4,
        zIndex: 50,
    },
    dropdownItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 15,
        paddingVertical: 12,
    },
    dropdownIcon: { 
        width: 20, 
        height: 20, 
        tintColor: '#7f8c8d'
    },
    activeDropdownIcon: {
        tintColor: '#007bff',
    },
    dropdownText: { 
        marginLeft: 15, 
        fontSize: 16, 
        color: '#333' 
    },
    activeDropdownText: {
        fontWeight: '700',
        color: '#007bff',
    }
});

export default SharedSearchBar;