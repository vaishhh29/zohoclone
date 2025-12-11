import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../../contexts/AuthContext';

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
    logout: require('../../../assets/exit.png'),
};

const mailOptions = [
    { key: 'Inbox', label: 'Inbox', screen: 'MailHome' },
    { key: 'Sent', label: 'Sent', screen: 'Sent' },
    { key: 'Spam', label: 'Spam', screen: 'MailHome' }, 
];

const getAvatarColor = (name) => {
    if (!name) return '#cccccc';
    const charCode = name.charCodeAt(0);
    const colors = ['#FF5733', '#33FF57', '#3357FF', '#FF33A1', '#33FFF6', '#A133FF', '#FF8F33', '#33FF8F', '#5733FF', '#A1FF33'];
    return colors[charCode % colors.length];
};

const UserAvatar = ({ user, onAvatarPress }) => {
    const hasProfilePic = user.profilePicUrl && user.profilePicUrl.length > 0;
    let nameForInitial = user.name || (user.email ? user.email.split('@')[0] : 'U');
    const userInitial = nameForInitial.charAt(0).toUpperCase();
    const userAvatarColor = getAvatarColor(nameForInitial);

    return (
        <TouchableOpacity style={styles.avatarWrapper} onPress={onAvatarPress}>
            {hasProfilePic ? (
                <Image source={{ uri: user.profilePicUrl }} style={styles.avatarImage} />
            ) : (
                <View style={[styles.avatarInitialContainer, { backgroundColor: userAvatarColor }]}>
                    <Text style={styles.avatarText}>{userInitial}</Text>
                </View>
            )}
        </TouchableOpacity>
    );
};

const SharedSearchBar = ({ currentFolder, searchTerm, onSearchChange }) => {
    const navigation = useNavigation();
    const { user, signOut } = useAuth();
    
    const currentUser = {
        name: user?.fullname || user?.username?.split('@')[0], 
        email: user?.username,
        profilePicUrl: null,
    };

    const [dropdownVisible, setDropdownVisible] = useState(false);
    const [avatarMenuVisible, setAvatarMenuVisible] = useState(false);

    const handleSelectFolder = (option) => {
        setDropdownVisible(false);
        setAvatarMenuVisible(false);
        
        // 🟢 Logic Update: If screen is MailHome, we pass the folder param.
        // Since we changed Spam to point to MailHome, it will now hit this block.
        if (option.screen === 'MailHome') {
            navigation.navigate('MailHome', { folder: option.key });
        } else {
            navigation.navigate(option.screen);
        }
    };

    const handleLogout = () => {
        setAvatarMenuVisible(false);
        signOut(); 
    };

    const toggleDropdown = () => {
        setAvatarMenuVisible(false);
        setDropdownVisible(prev => !prev);
    };

    const toggleAvatarMenu = () => {
        setDropdownVisible(false);
        setAvatarMenuVisible(prev => !prev);
    };

    return (
        <>
            <View style={styles.topBar}>
                <View style={styles.searchBarContainer}>
                    <TouchableOpacity onPress={toggleDropdown} style={styles.menuIconWrapper}>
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
                <UserAvatar user={currentUser} onAvatarPress={toggleAvatarMenu} />
            </View>

            <Text style={styles.folderHeader}>{currentFolder}</Text>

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
                                style={[styles.dropdownIcon, currentFolder === option.key && styles.activeDropdownIcon]} 
                            />
                            <Text style={[styles.dropdownText, currentFolder === option.key && styles.activeDropdownText]}>
                                {option.label}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>
            )}

            {avatarMenuVisible && (
                <View style={styles.avatarMenu}>
                    <Text style={styles.avatarMenuEmail} numberOfLines={1}>{currentUser.email}</Text>
                    <View style={styles.avatarMenuDivider} />
                    <TouchableOpacity style={styles.avatarMenuItem} onPress={handleLogout}>
                        <Image source={ICON_ASSETS.logout} style={styles.avatarMenuIcon} />
                        <Text style={styles.avatarMenuText}>Logout</Text>
                    </TouchableOpacity>
                </View>
            )}
        </>
    );
};

const styles = StyleSheet.create({
    topBar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 15, paddingTop: 10, paddingBottom: 5, backgroundColor: '#fff' },
    searchBarContainer: { flexDirection: 'row', alignItems: 'center', flex: 1, backgroundColor: '#f0f0f0', borderRadius: 25, height: 48, paddingHorizontal: 5, marginRight: 10, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2, elevation: 1 },
    menuIconWrapper: { padding: 10 },
    menuIcon: { width: 22, height: 22, tintColor: '#555' },
    searchInput: { flex: 1, fontSize: 16, paddingVertical: 5, paddingLeft: 5 },
    avatarWrapper: { width: 40, height: 40, borderRadius: 20 },
    avatarImage: { width: '100%', height: '100%', borderRadius: 20, resizeMode: 'cover' },
    avatarInitialContainer: { width: '100%', height: '100%', borderRadius: 20, justifyContent: 'center', alignItems: 'center' },
    avatarText: { fontSize: 18, fontWeight: '600', color: '#fff' },
    folderHeader: { alignSelf: 'flex-start', fontSize: 22, fontWeight: '700', color: '#34495e', marginBottom: 10, marginTop: 5, marginHorizontal: 15, backgroundColor: '#fff' },
    dropdownMenu: { position: 'absolute', top: 65, left: 15, width: 200, backgroundColor: '#fff', borderRadius: 8, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 5, elevation: 8, paddingVertical: 4, zIndex: 50 },
    dropdownItem: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 15, paddingVertical: 12 },
    dropdownIcon: { width: 20, height: 20, tintColor: '#7f8c8d' },
    activeDropdownIcon: { tintColor: '#007bff' },
    dropdownText: { marginLeft: 15, fontSize: 16, color: '#333' },
    activeDropdownText: { fontWeight: '700', color: '#007bff' },
    avatarMenu: { position: 'absolute', top: 65, right: 15, width: 220, backgroundColor: '#fff', borderRadius: 8, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 5, elevation: 8, paddingVertical: 10, zIndex: 50, alignItems: 'flex-start' },
    avatarMenuEmail: { paddingHorizontal: 15, marginBottom: 8, fontSize: 14, fontWeight: '600', color: '#007bff', maxWidth: '100%' },
    avatarMenuDivider: { height: 1, backgroundColor: '#f0f0f0', width: '100%', marginBottom: 8 },
    avatarMenuItem: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 15, paddingVertical: 10, width: '100%' },
    avatarMenuIcon: { width: 20, height: 20, tintColor: '#7f8c8d' },
    avatarMenuText: { marginLeft: 15, fontSize: 16, color: '#333' }
});

export default SharedSearchBar;