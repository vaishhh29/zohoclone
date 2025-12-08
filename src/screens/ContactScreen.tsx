import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  Modal,
} from 'react-native';

export default function ContactsApp() {
  const [contacts, setContacts] = useState([
    {
      id: 1,
      name: 'John Doe',
      email: 'john@example.com',
      phone: '+1 234 567 8900',
      company: 'Tech Corp',
      location: 'New York, USA',
      notes: 'Follow up on Q4 report.',
      avatar: 'J',
      avatarColor: '#2196F3',
    },
    {
      id: 2,
      name: 'Sarah Smith',
      email: 'sarah@example.com',
      phone: '+1 234 567 8901',
      company: 'Design Studio',
      location: 'Los Angeles, USA',
      notes: 'Interested in collaboration project.',
      avatar: 'S',
      avatarColor: '#2196F3',
    },
  ]);

  const [currentScreen, setCurrentScreen] = useState('list'); // 'list', 'detail', 'add', 'edit'
  const [selectedContact, setSelectedContact] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Form states
  const [formName, setFormName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formCompany, setFormCompany] = useState('');
  const [formLocation, setFormLocation] = useState('');
  const [formNotes, setFormNotes] = useState('');

  const openContact = (contact) => {
    setSelectedContact(contact);
    setCurrentScreen('detail');
  };

  const openAddModal = () => {
    clearForm();
    setCurrentScreen('add');
  };

  const openEditModal = () => {
    setFormName(selectedContact.name);
    setFormEmail(selectedContact.email);
    setFormPhone(selectedContact.phone);
    setFormCompany(selectedContact.company);
    setFormLocation(selectedContact.location);
    setFormNotes(selectedContact.notes);
    setCurrentScreen('edit');
  };

  const clearForm = () => {
    setFormName('');
    setFormEmail('');
    setFormPhone('');
    setFormCompany('');
    setFormLocation('');
    setFormNotes('');
  };

  const addContact = () => {
    if (!formName || !formEmail) return;

    const newContact = {
      id: Date.now(),
      name: formName,
      email: formEmail,
      phone: formPhone,
      company: formCompany,
      location: formLocation,
      notes: formNotes,
      avatar: formName.charAt(0).toUpperCase(),
      avatarColor: '#2196F3',
    };

    setContacts([...contacts, newContact]);
    setCurrentScreen('list');
    clearForm();
  };

  const updateContact = () => {
    if (!formName || !formEmail) return;

    const updatedContacts = contacts.map(contact =>
      contact.id === selectedContact.id
        ? {
            ...contact,
            name: formName,
            email: formEmail,
            phone: formPhone,
            company: formCompany,
            location: formLocation,
            notes: formNotes,
            avatar: formName.charAt(0).toUpperCase(),
          }
        : contact
    );

    setContacts(updatedContacts);
    setSelectedContact({
      ...selectedContact,
      name: formName,
      email: formEmail,
      phone: formPhone,
      company: formCompany,
      location: formLocation,
      notes: formNotes,
      avatar: formName.charAt(0).toUpperCase(),
    });
    setCurrentScreen('detail');
  };

  const deleteContact = () => {
    const filteredContacts = contacts.filter(c => c.id !== selectedContact.id);
    setContacts(filteredContacts);
    setCurrentScreen('list');
    setSelectedContact(null);
  };

  const cancelForm = () => {
    if (selectedContact) {
      setCurrentScreen('detail');
    } else {
      setCurrentScreen('list');
    }
    clearForm();
  };

  const filteredContacts = contacts.filter(contact =>
    contact.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    contact.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
    contact.company.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // List Screen
  if (currentScreen === 'list') {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="#fff" />
        
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Contacts ({contacts.length})</Text>
          <TouchableOpacity style={styles.addButton} onPress={openAddModal}>
            <Text style={styles.addButtonText}>+</Text>
          </TouchableOpacity>
        </View>

        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="Search contacts..."
            placeholderTextColor="#999"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>

        {/* Contacts List */}
        <ScrollView style={styles.contactsList}>
          {filteredContacts.map(contact => (
            <TouchableOpacity
              key={contact.id}
              style={styles.contactItem}
              onPress={() => openContact(contact)}
              activeOpacity={0.7}
            >
              <View style={[styles.avatar, { backgroundColor: contact.avatarColor }]}>
                <Text style={styles.avatarText}>{contact.avatar}</Text>
              </View>
              <View style={styles.contactInfo}>
                <Text style={styles.contactName}>{contact.name}</Text>
                <Text style={styles.contactEmail}>{contact.email}</Text>
                <Text style={styles.contactCompany}>🏢 {contact.company}</Text>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </SafeAreaView>
    );
  }

  // Detail Screen
  if (currentScreen === 'detail') {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="#fff" />
        
        {/* Header */}
        <View style={styles.detailHeader}>
          <TouchableOpacity onPress={() => setCurrentScreen('list')} style={styles.backButton}>
            <Text style={styles.backButtonText}>← Back</Text>
          </TouchableOpacity>
          <View style={styles.headerActions}>
            <TouchableOpacity onPress={openEditModal} style={styles.iconButton}>
              <Text style={styles.iconText}>✏️ Edit</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={deleteContact} style={styles.iconButton}>
              <Text style={styles.deleteIcon}>🗑️</Text>
            </TouchableOpacity>
          </View>
        </View>

        <ScrollView style={styles.detailContent}>
          {/* Profile Section */}
          <View style={styles.profileSection}>
            <View style={[styles.largeAvatar, { backgroundColor: selectedContact.avatarColor }]}>
              <Text style={styles.largeAvatarText}>{selectedContact.avatar}</Text>
            </View>
            <Text style={styles.detailName}>{selectedContact.name}</Text>
            <Text style={styles.detailCompany}>{selectedContact.company}</Text>
          </View>

          {/* Contact Info */}
          <View style={styles.infoSection}>
            <View style={styles.infoRow}>
              <View style={styles.infoItem}>
                <Text style={styles.infoLabel}>📧 Email</Text>
                <Text style={styles.infoValue}>{selectedContact.email}</Text>
              </View>
            </View>

            <View style={styles.infoRow}>
              <View style={styles.infoItem}>
                <Text style={styles.infoLabel}>📞 Phone</Text>
                <Text style={styles.infoValue}>{selectedContact.phone}</Text>
              </View>
            </View>

            <View style={styles.infoRow}>
              <View style={styles.infoItem}>
                <Text style={styles.infoLabel}>📍 Location</Text>
                <Text style={styles.infoValue}>{selectedContact.location}</Text>
              </View>
            </View>
          </View>

          {/* Notes Section */}
          {selectedContact.notes && (
            <View style={styles.notesSection}>
              <Text style={styles.notesTitle}>Notes</Text>
              <Text style={styles.notesText}>{selectedContact.notes}</Text>
            </View>
          )}
        </ScrollView>
      </SafeAreaView>
    );
  }

  // Add/Edit Form Screen
  const isEditMode = currentScreen === 'edit';
  
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      
      <ScrollView style={styles.modalContainer} contentContainerStyle={styles.modalContent}>
        <Text style={styles.modalTitle}>
          {isEditMode ? 'Edit Contact' : 'Add New Contact'}
        </Text>

        {/* Name */}
        <View style={styles.formGroup}>
          <Text style={styles.label}>Name *</Text>
          <View style={styles.inputContainer}>
            <Text style={styles.inputIcon}>👤</Text>
            <TextInput
              style={styles.input}
              placeholder="Full Name"
              placeholderTextColor="#999"
              value={formName}
              onChangeText={setFormName}
            />
          </View>
        </View>

        {/* Email */}
        <View style={styles.formGroup}>
          <Text style={styles.label}>Email *</Text>
          <View style={styles.inputContainer}>
            <Text style={styles.inputIcon}>📧</Text>
            <TextInput
              style={styles.input}
              placeholder="email@example.com"
              placeholderTextColor="#999"
              value={formEmail}
              onChangeText={setFormEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>
        </View>

        {/* Phone */}
        <View style={styles.formGroup}>
          <Text style={styles.label}>Phone</Text>
          <View style={styles.inputContainer}>
            <Text style={styles.inputIcon}>📞</Text>
            <TextInput
              style={styles.input}
              placeholder="(123) 456-7890"
              placeholderTextColor="#999"
              value={formPhone}
              onChangeText={setFormPhone}
              keyboardType="phone-pad"
            />
          </View>
        </View>

        {/* Company */}
        <View style={styles.formGroup}>
          <Text style={styles.label}>Company</Text>
          <View style={styles.inputContainer}>
            <Text style={styles.inputIcon}>🏢</Text>
            <TextInput
              style={styles.input}
              placeholder="Company Name"
              placeholderTextColor="#999"
              value={formCompany}
              onChangeText={setFormCompany}
            />
          </View>
        </View>

        {/* Location */}
        <View style={styles.formGroup}>
          <Text style={styles.label}>Location</Text>
          <View style={styles.inputContainer}>
            <Text style={styles.inputIcon}>📍</Text>
            <TextInput
              style={styles.input}
              placeholder="City, Country"
              placeholderTextColor="#999"
              value={formLocation}
              onChangeText={setFormLocation}
            />
          </View>
        </View>

        {/* Notes */}
        <View style={styles.formGroup}>
          <Text style={styles.label}>Notes</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Additional notes..."
            placeholderTextColor="#999"
            value={formNotes}
            onChangeText={setFormNotes}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
        </View>

        {/* Buttons */}
        <View style={styles.buttonContainer}>
          <TouchableOpacity 
            style={styles.saveButton} 
            onPress={isEditMode ? updateContact : addContact}
          >
            <Text style={styles.saveButtonText}>
              {isEditMode ? '✓ Update Contact' : '+ Add Contact'}
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.cancelButton} onPress={cancelForm}>
            <Text style={styles.cancelButtonText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  
  // List Screen
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
  },
  addButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#2196F3',
    justifyContent: 'center',
    alignItems: 'center',
  },
  addButtonText: {
    fontSize: 28,
    color: '#fff',
    fontWeight: 'bold',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    paddingTop: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  searchIcon: {
    fontSize: 18,
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#333',
    padding: 0,
  },
  contactsList: {
    flex: 1,
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  avatarText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  contactInfo: {
    flex: 1,
  },
  contactName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  contactEmail: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  contactCompany: {
    fontSize: 13,
    color: '#999',
  },
  
  // Detail Screen
  detailHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  backButton: {
    paddingVertical: 8,
    paddingRight: 16,
  },
  backButtonText: {
    fontSize: 16,
    color: '#333',
    fontWeight: '600',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  iconText: {
    fontSize: 14,
    color: '#333',
  },
  deleteIcon: {
    fontSize: 20,
  },
  detailContent: {
    flex: 1,
  },
  profileSection: {
    alignItems: 'center',
    padding: 32,
    backgroundColor: '#f8f9fa',
  },
  largeAvatar: {
    width: 96,
    height: 96,
    borderRadius: 48,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  largeAvatarText: {
    fontSize: 40,
    fontWeight: 'bold',
    color: '#fff',
  },
  detailName: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  detailCompany: {
    fontSize: 16,
    color: '#666',
  },
  infoSection: {
    padding: 20,
  },
  infoRow: {
    marginBottom: 24,
  },
  infoItem: {
    backgroundColor: '#f8f9fa',
    padding: 16,
    borderRadius: 8,
  },
  infoLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  infoValue: {
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
  },
  notesSection: {
    padding: 20,
    paddingTop: 0,
  },
  notesTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  notesText: {
    fontSize: 15,
    color: '#666',
    lineHeight: 22,
    backgroundColor: '#f8f9fa',
    padding: 16,
    borderRadius: 8,
  },
  
  // Form Modal
  modalContainer: {
    flex: 1,
    backgroundColor: '#fff',
  },
  modalContent: {
    padding: 24,
    paddingBottom: 40,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 24,
    textAlign: 'center',
  },
  formGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    paddingHorizontal: 12,
  },
  inputIcon: {
    fontSize: 18,
    marginRight: 8,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: '#333',
    paddingVertical: 12,
  },
  textArea: {
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    padding: 12,
    minHeight: 100,
  },
  buttonContainer: {
    marginTop: 12,
    gap: 12,
  },
  saveButton: {
    backgroundColor: '#2196F3',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  cancelButton: {
    backgroundColor: '#e0e0e0',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
});