import React, { useState, useLayoutEffect } from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import SharedSearchBar from './SharedSearchBar';

const mockTrash = [
  { id: '1', subject: 'Old Invoice', sender: 'accounts@mail.com', time: 'Deleted 3 days ago' },
  { id: '2', subject: 'Cancelled Event', sender: 'events@mail.com', time: 'Deleted 1 week ago' },
  { id: '3', subject: 'Expired Promotion', sender: 'marketing@store.com', time: 'Deleted 2 weeks ago' },
];

export default function TrashScreen() {
  const navigation = useNavigation();
  const [searchTerm, setSearchTerm] = useState('');

  // Hide the navigation header
  useLayoutEffect(() => {
    navigation.setOptions({
      headerShown: false,
    });
  }, [navigation]);

  // Filter trash items based on search term
  const filteredTrash = mockTrash.filter(item =>
    item.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.sender.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <View style={styles.container}>
      {/* Shared Search Bar */}
      <SharedSearchBar 
        currentFolder="Trash"
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
      />

      <FlatList
        data={filteredTrash}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.sender}>{item.sender}</Text>
            <Text style={styles.subject}>{item.subject}</Text>
            <Text style={styles.time}>{item.time}</Text>
          </View>
        )}
        ListEmptyComponent={
          <Text style={styles.emptyText}>No trash items found</Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  card: { padding: 15, borderBottomWidth: 1, borderColor: "#f1f1f1" },
  sender: { fontWeight: "600", fontSize: 16 },
  subject: { fontSize: 15, marginTop: 2 },
  time: { fontSize: 13, color: "#777", marginTop: 2 },
  emptyText: { textAlign: 'center', marginTop: 20, color: '#999', fontSize: 16 }
});