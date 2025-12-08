import React, { useState, useLayoutEffect } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, Modal, TextInput } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import SharedSearchBar from './SharedSearchBar';

export default function GroupsScreen() {
  const navigation = useNavigation();
  const [groups, setGroups] = useState([
    { id: '1', name: 'Team Alpha' },
    { id: '2', name: 'Friends' },
    { id: '3', name: 'Work' },
  ]);

  const [modalVisible, setModalVisible] = useState(false);
  const [groupName, setGroupName] = useState("");
  const [searchTerm, setSearchTerm] = useState('');

  // Hide the navigation header
  useLayoutEffect(() => {
    navigation.setOptions({
      headerShown: false,
    });
  }, [navigation]);

  const addGroup = () => {
    if (!groupName.trim()) return;
    setGroups([...groups, { id: Date.now().toString(), name: groupName }]);
    setGroupName("");
    setModalVisible(false);
  };

  // Filter groups based on search term
  const filteredGroups = groups.filter(group =>
    group.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <View style={styles.container}>
      {/* Shared Search Bar */}
      <SharedSearchBar 
        currentFolder="Group"
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
      />

      {/* Header with + button */}
      <View style={styles.headerContainer}>
        <TouchableOpacity style={styles.headerButton} onPress={() => setModalVisible(true)}>
          <Text style={styles.headerButtonText}>+</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={filteredGroups}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.groupItem}>
            <Text style={styles.groupText}>{item.name}</Text>
          </View>
        )}
        ListEmptyComponent={
          <Text style={styles.emptyText}>No groups found</Text>
        }
      />

      {/* Modal */}
      <Modal visible={modalVisible} transparent animationType="slide">
        <View style={styles.modalContainer}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Create New Group</Text>
            <TextInput
              placeholder="Group Name"
              value={groupName}
              onChangeText={setGroupName}
              style={styles.input}
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setModalVisible(false)}>
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.addBtn} onPress={addGroup}>
                <Text style={styles.addText}>Create</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },

  // Header container (now only contains the + button, aligned to right)
  headerContainer: {
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderColor: "#eee",
    backgroundColor: "#fff",
  },
  headerButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#007bff",
    justifyContent: "center",
    alignItems: "center",
  },
  headerButtonText: { color: "#fff", fontSize: 24, fontWeight: "700" },

  groupItem: { padding: 15, borderBottomWidth: 1, borderColor: "#f1f1f1" },
  groupText: { fontSize: 16, fontWeight: "600" },
  emptyText: { textAlign: 'center', marginTop: 20, color: '#999', fontSize: 16 },

  modalContainer: { flex: 1, justifyContent: "center", backgroundColor: "rgba(0,0,0,0.5)" },
  modalCard: { backgroundColor: "#fff", margin: 20, padding: 20, borderRadius: 8 },
  modalTitle: { fontSize: 20, fontWeight: "700", marginBottom: 10 },
  input: { borderWidth: 1, borderColor: "#ccc", padding: 10, borderRadius: 5, marginBottom: 15 },

  modalButtons: { flexDirection: "row", justifyContent: "space-between" },
  cancelBtn: { padding: 10 },
  cancelText: { color: "#555", fontSize: 16 },
  addBtn: { backgroundColor: "#007bff", padding: 10, borderRadius: 5 },
  addText: { color: "#fff", fontSize: 16 }
});