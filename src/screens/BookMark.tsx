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
  Linking,
} from 'react-native';

export default function BookmarkManager() {
  const [bookmarks, setBookmarks] = useState([
    {
      id: 1,
      title: 'Tailwind CSS Docs',
      url: 'tailwindcss.com',
      category: 'Design',
      tags: ['tailwind', 'css'],
      added: '12/1/2025',
    },
    {
      id: 2,
      title: 'React Documentation',
      url: 'react.dev',
      category: 'Development',
      tags: ['react', 'docs'],
      added: '11/30/2025',
    },
  ]);

  const [showAddModal, setShowAddModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [showCategoryPicker, setShowCategoryPicker] = useState(false);

  // Form states
  const [formTitle, setFormTitle] = useState('');
  const [formUrl, setFormUrl] = useState('');
  const [formCategory, setFormCategory] = useState('Development');
  const [formTags, setFormTags] = useState('');
  const [showFormCategoryPicker, setShowFormCategoryPicker] = useState(false);

  const categories = ['All', 'Design', 'Development', 'Tutorial', 'Tools', 'Documentation'];
  const formCategories = ['Design', 'Development', 'Tutorial', 'Tools', 'Documentation'];

  const openAddModal = () => {
    clearForm();
    setShowAddModal(true);
  };

  const closeAddModal = () => {
    setShowAddModal(false);
    clearForm();
  };

  const clearForm = () => {
    setFormTitle('');
    setFormUrl('');
    setFormCategory('Development');
    setFormTags('');
  };

  const addBookmark = () => {
    if (!formTitle || !formUrl) return;

    const newBookmark = {
      id: Date.now(),
      title: formTitle,
      url: formUrl,
      category: formCategory,
      tags: formTags.split(',').map(tag => tag.trim().toLowerCase()).filter(tag => tag),
      added: new Date().toLocaleDateString(),
    };

    setBookmarks([newBookmark, ...bookmarks]);
    closeAddModal();
  };

  const deleteBookmark = (id) => {
    setBookmarks(bookmarks.filter(b => b.id !== id));
  };

  const openUrl = (url) => {
    let fullUrl = url;
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      fullUrl = 'https://' + url;
    }
    Linking.openURL(fullUrl);
  };

  const filteredBookmarks = bookmarks.filter(bookmark => {
    const matchesSearch = 
      bookmark.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      bookmark.url.toLowerCase().includes(searchQuery.toLowerCase()) ||
      bookmark.tags.some(tag => tag.includes(searchQuery.toLowerCase()));
    
    const matchesCategory = selectedCategory === 'All' || bookmark.category === selectedCategory;
    
    return matchesSearch && matchesCategory;
  });

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1e293b" />
      
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Bookmark Manager</Text>
        <TouchableOpacity style={styles.addButton} onPress={openAddModal}>
          <Text style={styles.addButtonText}>+ Add New</Text>
        </TouchableOpacity>
      </View>

      {/* Search and Filter */}
      <View style={styles.searchContainer}>
        <View style={styles.searchBox}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="Search by title, URL, or tag..."
            placeholderTextColor="#64748b"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
        
        <TouchableOpacity 
          style={styles.filterButton}
          onPress={() => setShowCategoryPicker(true)}
        >
          <Text style={styles.filterButtonText}>{selectedCategory}</Text>
          <Text style={styles.dropdownIcon}>▼</Text>
        </TouchableOpacity>
      </View>

      {/* Bookmarks Grid */}
      <ScrollView style={styles.bookmarksContainer} contentContainerStyle={styles.bookmarksGrid}>
        {filteredBookmarks.map(bookmark => (
          <View key={bookmark.id} style={styles.bookmarkCard}>
            <View style={styles.cardHeader}>
              <Text style={styles.bookmarkTitle} numberOfLines={2}>
                {bookmark.title}
              </Text>
              <TouchableOpacity 
                onPress={() => deleteBookmark(bookmark.id)}
                style={styles.deleteButton}
              >
                <Text style={styles.deleteIcon}>🗑️</Text>
              </TouchableOpacity>
            </View>
            
            <TouchableOpacity onPress={() => openUrl(bookmark.url)}>
              <Text style={styles.bookmarkUrl} numberOfLines={1}>
                {bookmark.url} ↗
              </Text>
            </TouchableOpacity>
            
            <View style={styles.tagsContainer}>
              <View style={styles.categoryTag}>
                <Text style={styles.categoryIcon}>📁</Text>
                <Text style={styles.categoryText}>{bookmark.category}</Text>
              </View>
              {bookmark.tags.map((tag, index) => (
                <View key={index} style={styles.tag}>
                  <Text style={styles.tagIcon}>🏷️</Text>
                  <Text style={styles.tagText}>{tag}</Text>
                </View>
              ))}
            </View>
            
            <Text style={styles.bookmarkDate}>Added: {bookmark.added}</Text>
          </View>
        ))}
        
        {filteredBookmarks.length === 0 && (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>📚</Text>
            <Text style={styles.emptyText}>No bookmarks found</Text>
          </View>
        )}
      </ScrollView>

      {/* Category Filter Picker Modal */}
      <Modal
        visible={showCategoryPicker}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowCategoryPicker(false)}
      >
        <TouchableOpacity 
          style={styles.modalOverlay} 
          activeOpacity={1}
          onPress={() => setShowCategoryPicker(false)}
        >
          <View style={styles.pickerModal}>
            <Text style={styles.pickerTitle}>Filter by Category</Text>
            {categories.map(category => (
              <TouchableOpacity
                key={category}
                style={[
                  styles.pickerOption,
                  selectedCategory === category && styles.pickerOptionSelected
                ]}
                onPress={() => {
                  setSelectedCategory(category);
                  setShowCategoryPicker(false);
                }}
              >
                <Text style={[
                  styles.pickerOptionText,
                  selectedCategory === category && styles.pickerOptionTextSelected
                ]}>
                  {category}
                </Text>
                {selectedCategory === category && (
                  <Text style={styles.checkmark}>✓</Text>
                )}
              </TouchableOpacity>
            ))}
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Add Bookmark Modal */}
      <Modal
        visible={showAddModal}
        transparent={true}
        animationType="slide"
        onRequestClose={closeAddModal}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.addModal}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add New Bookmark</Text>
              <TouchableOpacity onPress={closeAddModal}>
                <Text style={styles.closeButton}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalForm}>
              {/* Title */}
              <View style={styles.formGroup}>
                <Text style={styles.label}>Title *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Bookmark title (e.g., Cool JS Library)"
                  placeholderTextColor="#64748b"
                  value={formTitle}
                  onChangeText={setFormTitle}
                />
              </View>

              {/* URL */}
              <View style={styles.formGroup}>
                <Text style={styles.label}>URL *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="https://example.com/resource"
                  placeholderTextColor="#64748b"
                  value={formUrl}
                  onChangeText={setFormUrl}
                  autoCapitalize="none"
                  keyboardType="url"
                />
              </View>

              {/* Category */}
              <View style={styles.formGroup}>
                <Text style={styles.label}>Category</Text>
                <TouchableOpacity 
                  style={styles.input}
                  onPress={() => setShowFormCategoryPicker(true)}
                >
                  <Text style={styles.inputText}>{formCategory}</Text>
                </TouchableOpacity>
              </View>

              {/* Tags */}
              <View style={styles.formGroup}>
                <Text style={styles.label}>Tags (comma-separated, lowercase recommended)</Text>
                <TextInput
                  style={styles.input}
                  placeholder="js, docs, tutorial"
                  placeholderTextColor="#64748b"
                  value={formTags}
                  onChangeText={setFormTags}
                  autoCapitalize="none"
                />
              </View>

              {/* Buttons */}
              <View style={styles.buttonContainer}>
                <TouchableOpacity style={styles.saveButton} onPress={addBookmark}>
                  <Text style={styles.saveButtonText}>+ Add Bookmark</Text>
                </TouchableOpacity>
                
                <TouchableOpacity style={styles.cancelButton} onPress={closeAddModal}>
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>

            {/* Form Category Picker */}
            <Modal
              visible={showFormCategoryPicker}
              transparent={true}
              animationType="fade"
              onRequestClose={() => setShowFormCategoryPicker(false)}
            >
              <TouchableOpacity 
                style={styles.modalOverlay} 
                activeOpacity={1}
                onPress={() => setShowFormCategoryPicker(false)}
              >
                <View style={styles.pickerModal}>
                  <Text style={styles.pickerTitle}>Select Category</Text>
                  {formCategories.map(category => (
                    <TouchableOpacity
                      key={category}
                      style={[
                        styles.pickerOption,
                        formCategory === category && styles.pickerOptionSelected
                      ]}
                      onPress={() => {
                        setFormCategory(category);
                        setShowFormCategoryPicker(false);
                      }}
                    >
                      <Text style={[
                        styles.pickerOptionText,
                        formCategory === category && styles.pickerOptionTextSelected
                      ]}>
                        {category}
                      </Text>
                      {formCategory === category && (
                        <Text style={styles.checkmark}>✓</Text>
                      )}
                    </TouchableOpacity>
                  ))}
                </View>
              </TouchableOpacity>
            </Modal>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
  },
  
  // Header
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingBottom: 16,
    backgroundColor: '#1e293b',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#60a5fa',
  },
  addButton: {
    backgroundColor: '#2563eb',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
  },
  addButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
  },
  
  // Search and Filter
  searchContainer: {
    padding: 16,
    paddingTop: 12,
    backgroundColor: '#1e293b',
    flexDirection: 'row',
    gap: 12,
  },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#334155',
    borderRadius: 8,
    paddingHorizontal: 12,
  },
  searchIcon: {
    fontSize: 16,
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: '#e2e8f0',
    paddingVertical: 10,
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#334155',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    gap: 8,
  },
  filterButtonText: {
    fontSize: 14,
    color: '#e2e8f0',
    fontWeight: '500',
  },
  dropdownIcon: {
    fontSize: 10,
    color: '#94a3b8',
  },
  
  // Bookmarks Grid
  bookmarksContainer: {
    flex: 1,
  },
  bookmarksGrid: {
    padding: 16,
    gap: 16,
  },
  bookmarkCard: {
    backgroundColor: '#1e293b',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#334155',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  bookmarkTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#e2e8f0',
    flex: 1,
    marginRight: 8,
  },
  deleteButton: {
    padding: 4,
  },
  deleteIcon: {
    fontSize: 18,
  },
  bookmarkUrl: {
    fontSize: 14,
    color: '#60a5fa',
    marginBottom: 12,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  categoryTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fbbf24',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    gap: 4,
  },
  categoryIcon: {
    fontSize: 12,
  },
  categoryText: {
    fontSize: 12,
    color: '#78350f',
    fontWeight: '600',
  },
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2563eb',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    gap: 4,
  },
  tagIcon: {
    fontSize: 12,
  },
  tagText: {
    fontSize: 12,
    color: '#e0e7ff',
    fontWeight: '500',
  },
  bookmarkDate: {
    fontSize: 12,
    color: '#64748b',
    marginTop: 4,
  },
  
  // Empty State
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 16,
    color: '#64748b',
  },
  
  // Modals
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  
  // Picker Modal
  pickerModal: {
    backgroundColor: '#1e293b',
    borderRadius: 12,
    padding: 20,
    width: '80%',
    maxWidth: 320,
  },
  pickerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#e2e8f0',
    marginBottom: 16,
    textAlign: 'center',
  },
  pickerOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 14,
    borderRadius: 8,
    marginBottom: 8,
  },
  pickerOptionSelected: {
    backgroundColor: '#334155',
  },
  pickerOptionText: {
    fontSize: 16,
    color: '#94a3b8',
  },
  pickerOptionTextSelected: {
    color: '#60a5fa',
    fontWeight: '600',
  },
  checkmark: {
    fontSize: 18,
    color: '#60a5fa',
  },
  
  // Add Modal
  addModal: {
    backgroundColor: '#1e293b',
    borderRadius: 16,
    width: '90%',
    maxWidth: 500,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#334155',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#e2e8f0',
  },
  closeButton: {
    fontSize: 24,
    color: '#94a3b8',
    fontWeight: '300',
  },
  modalForm: {
    padding: 20,
  },
  formGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#e2e8f0',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#334155',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 14,
    color: '#e2e8f0',
    borderWidth: 1,
    borderColor: '#475569',
  },
  inputText: {
    fontSize: 14,
    color: '#e2e8f0',
  },
  buttonContainer: {
    gap: 12,
    marginTop: 8,
  },
  saveButton: {
    backgroundColor: '#2563eb',
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  cancelButton: {
    backgroundColor: '#475569',
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#e2e8f0',
  },
});