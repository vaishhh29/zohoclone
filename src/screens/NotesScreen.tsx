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

export default function NotesApp() {
  const [notes, setNotes] = useState([
    {
      id: 1,
      title: 'New Note',
      content: '',
      color: '#FFFFFF',
      created: new Date().toLocaleString(),
      updated: new Date().toLocaleString(),
    },
    {
      id: 2,
      title: 'My Summer Plans',
      content: 'Beach vacation, hiking trips, reading books, learn guitar, visit family...',
      color: '#FFF9C4',
      created: '12/3/2025, 10:30:00 AM',
      updated: '12/3/2025',
    },
    {
      id: 3,
      title: 'Shopping List',
      content: 'Milk, Eggs, Bread, Coffee, Tomatoes, Lettuce, Cheese, Pasta, Basil, Olive Oil',
      color: '#C8E6C9',
      created: '12/3/2025, 09:15:00 AM',
      updated: '12/3/2025',
    },
    {
      id: 4,
      title: 'Meeting Agenda',
      content: '1. Review Q3 results. 2. Discuss Q4 goals. 3. Finalize holiday schedule.',
      color: '#BBDEFB',
      created: '12/2/2025, 03:45:00 PM',
      updated: '12/2/2025',
    },
    {
      id: 5,
      title: 'Book Ideas',
      content: 'Fiction novel about time travel, Self-help book on productivity, Children\'s story',
      color: '#FFCDD2',
      created: '12/1/2025, 02:00:00 PM',
      updated: '12/1/2025',
    },
  ]);

  const [currentScreen, setCurrentScreen] = useState('list'); // 'list' or 'detail'
  const [selectedNote, setSelectedNote] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState('');
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const colors = [
    '#FFF9C4', // Yellow
    '#C8E6C9', // Green
    '#FFFFFF', // White
    '#FFCDD2', // Pink
    '#E1BEE7', // Purple
    '#BBDEFB', // Blue
  ];

  const createNewNote = () => {
    const newNote = {
      id: Date.now(),
      title: 'New Note',
      content: '',
      color: '#FFFFFF',
      created: new Date().toLocaleString(),
      updated: new Date().toLocaleString().split(',')[0],
    };
    setNotes([newNote, ...notes]);
    setSelectedNote(newNote);
    setCurrentScreen('detail');
    setIsEditing(true);
    setEditTitle(newNote.title);
    setEditContent(newNote.content);
  };

  const openNote = (note) => {
    setSelectedNote(note);
    setCurrentScreen('detail');
    setIsEditing(false);
  };

  const goBack = () => {
    if (isEditing) {
      saveEdit();
    }
    setCurrentScreen('list');
    setSelectedNote(null);
  };

  const startEditing = () => {
    setEditTitle(selectedNote.title);
    setEditContent(selectedNote.content);
    setIsEditing(true);
  };

  const saveEdit = () => {
    if (!selectedNote) return;
    
    const updatedNotes = notes.map(note =>
      note.id === selectedNote.id
        ? {
            ...note,
            title: editTitle,
            content: editContent,
            updated: new Date().toLocaleString().split(',')[0],
          }
        : note
    );
    setNotes(updatedNotes);
    setSelectedNote({
      ...selectedNote,
      title: editTitle,
      content: editContent,
      updated: new Date().toLocaleString().split(',')[0],
    });
    setIsEditing(false);
  };

  const changeNoteColor = (color) => {
    const updatedNotes = notes.map(note =>
      note.id === selectedNote.id ? { ...note, color } : note
    );
    setNotes(updatedNotes);
    setSelectedNote({ ...selectedNote, color });
    setShowColorPicker(false);
  };

  const deleteNote = () => {
    const filteredNotes = notes.filter(note => note.id !== selectedNote.id);
    setNotes(filteredNotes);
    setCurrentScreen('list');
    setSelectedNote(null);
    setIsEditing(false);
  };

  const filteredNotes = notes.filter(note =>
    note.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    note.content.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // List Screen
  if (currentScreen === 'list') {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="#fff" />
        
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>📝 Notes</Text>
        </View>

        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <TextInput
            style={styles.searchInput}
            placeholder="Search notes..."
            placeholderTextColor="#999"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>

        {/* Notes Grid */}
        <ScrollView style={styles.notesContainer} contentContainerStyle={styles.notesGrid}>
          {filteredNotes.map(note => (
            <TouchableOpacity
              key={note.id}
              style={[styles.noteCard, { backgroundColor: note.color }]}
              onPress={() => openNote(note)}
              activeOpacity={0.7}
            >
              <Text style={styles.noteCardTitle} numberOfLines={2}>
                {note.title}
              </Text>
              <Text style={styles.noteCardContent} numberOfLines={4}>
                {note.content || 'Empty note'}
              </Text>
              <Text style={styles.noteCardDate}>{note.updated}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Floating Add Button */}
        <TouchableOpacity style={styles.fab} onPress={createNewNote}>
          <Text style={styles.fabText}>+</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  // Detail Screen
  return (
    <SafeAreaView style={[styles.container, { backgroundColor: selectedNote?.color || '#fff' }]}>
      <StatusBar barStyle="dark-content" backgroundColor={selectedNote?.color || '#fff'} />
      
      {/* Top Bar */}
      <View style={[styles.detailHeader, { backgroundColor: selectedNote?.color }]}>
        <TouchableOpacity onPress={goBack} style={styles.backButton}>
          <Text style={styles.backButtonText}>← Back</Text>
        </TouchableOpacity>
        
        <View style={styles.headerActions}>
          <TouchableOpacity onPress={() => setShowColorPicker(true)} style={styles.iconButton}>
            <View style={[styles.colorPreview, { backgroundColor: selectedNote?.color }]} />
          </TouchableOpacity>
          
          <TouchableOpacity onPress={isEditing ? saveEdit : startEditing} style={styles.iconButton}>
            <Text style={styles.iconText}>{isEditing ? '✓' : '✏️'}</Text>
          </TouchableOpacity>
          
          <TouchableOpacity onPress={deleteNote} style={styles.iconButton}>
            <Text style={styles.iconText}>🗑️</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Content */}
      <ScrollView style={styles.detailContent}>
        {isEditing ? (
          <>
            <TextInput
              style={styles.titleInput}
              value={editTitle}
              onChangeText={setEditTitle}
              placeholder="Note Title"
              placeholderTextColor="#999"
              multiline
            />
            <TextInput
              style={styles.contentInput}
              value={editContent}
              onChangeText={setEditContent}
              placeholder="Start typing..."
              placeholderTextColor="#999"
              multiline
              textAlignVertical="top"
            />
          </>
        ) : (
          <>
            <Text style={styles.detailTitle}>{selectedNote?.title}</Text>
            <Text style={styles.detailDate}>
              Created: {selectedNote?.created}
            </Text>
            <Text style={styles.detailDate}>
              Last Modified: {selectedNote?.updated}
            </Text>
            <Text style={styles.detailContentText}>
              {selectedNote?.content || 'Empty note'}
            </Text>
          </>
        )}
      </ScrollView>

      {/* Color Picker Modal */}
      <Modal
        visible={showColorPicker}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowColorPicker(false)}
      >
        <TouchableOpacity 
          style={styles.modalOverlay} 
          activeOpacity={1}
          onPress={() => setShowColorPicker(false)}
        >
          <View style={styles.colorPickerModal}>
            <Text style={styles.modalTitle}>Choose Color</Text>
            <View style={styles.colorGrid}>
              {colors.map((color, index) => (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.colorOption,
                    { backgroundColor: color },
                    selectedNote?.color === color && styles.colorOptionSelected,
                  ]}
                  onPress={() => changeNoteColor(color)}
                />
              ))}
            </View>
          </View>
        </TouchableOpacity>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  
  // List Screen Styles
  header: {
    backgroundColor: '#fff',
    padding: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#333',
  },
  searchContainer: {
    backgroundColor: '#fff',
    padding: 16,
    paddingTop: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  searchInput: {
    backgroundColor: '#f5f5f5',
    borderRadius: 12,
    padding: 12,
    fontSize: 16,
    color: '#333',
  },
  notesContainer: {
    flex: 1,
  },
  notesGrid: {
    padding: 16,
    paddingBottom: 80,
  },
  noteCard: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    minHeight: 140,
  },
  noteCardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  noteCardContent: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
    lineHeight: 20,
  },
  noteCardDate: {
    fontSize: 12,
    color: '#999',
    marginTop: 'auto',
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#2196F3',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  fabText: {
    fontSize: 32,
    color: '#fff',
    fontWeight: 'bold',
  },
  
  // Detail Screen Styles
  detailHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.1)',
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
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconText: {
    fontSize: 20,
  },
  colorPreview: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: '#333',
  },
  detailContent: {
    flex: 1,
    padding: 20,
  },
  detailTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  detailDate: {
    fontSize: 13,
    color: '#666',
    marginBottom: 6,
  },
  detailContentText: {
    fontSize: 16,
    color: '#333',
    lineHeight: 24,
    marginTop: 20,
  },
  titleInput: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
    padding: 0,
  },
  contentInput: {
    fontSize: 16,
    color: '#333',
    lineHeight: 24,
    marginTop: 20,
    minHeight: 300,
    padding: 0,
  },
  
  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  colorPickerModal: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 24,
    width: '80%',
    maxWidth: 320,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 20,
    textAlign: 'center',
  },
  colorGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 16,
  },
  colorOption: {
    width: 56,
    height: 56,
    borderRadius: 28,
    borderWidth: 2,
    borderColor: '#ddd',
  },
  colorOptionSelected: {
    borderColor: '#333',
    borderWidth: 4,
  },
});