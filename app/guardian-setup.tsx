import React, { useState, useEffect } from 'react';
import { 
  View, Text, StyleSheet, TextInput, 
  TouchableOpacity, FlatList, Alert 
} from 'react-native';
import { Stack, router } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/constants/colors';
import { Typography } from '@/constants/typography';
import { useAppContext } from '@/context/AppContext';
import { Guardian } from '@/types';

const STORAGE_KEY = 'safeher_guardians';
const USER_KEY = 'safeher_user_name';

export default function GuardianSetupScreen() {
  const { guardians, setGuardians, userName, setUserName } = useAppContext();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [tempUserName, setTempUserName] = useState(userName);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [storedGuardians, storedName] = await Promise.all([
        AsyncStorage.getItem(STORAGE_KEY),
        AsyncStorage.getItem(USER_KEY)
      ]);
      if (storedGuardians) setGuardians(JSON.parse(storedGuardians));
      if (storedName) {
        setUserName(storedName);
        setTempUserName(storedName);
      }
    } catch (e) {
      console.error('Failed to load data', e);
    }
  };

  const saveUserName = async () => {
    if (!tempUserName.trim()) return;
    try {
      await AsyncStorage.setItem(USER_KEY, tempUserName.trim());
      setUserName(tempUserName.trim());
      Alert.alert('Success', 'Profile updated!');
    } catch (e) {
      Alert.alert('Error', 'Failed to save name.');
    }
  };

  const saveGuardian = async () => {
    if (!name.trim() || !phone.trim()) {
      Alert.alert('Error', 'Please enter both name and phone number.');
      return;
    }

    const newGuardian: Guardian = {
      id: Date.now().toString(),
      name: name.trim(),
      phone: phone.trim(),
    };

    const updated = [...guardians, newGuardian];
    setGuardians(updated);
    
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      setName('');
      setPhone('');
    } catch (e) {
      Alert.alert('Error', 'Failed to save contact.');
    }
  };

  const deleteGuardian = async (id: string) => {
    const updated = guardians.filter(g => g.id !== id);
    setGuardians(updated);
    
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch (e) {
      Alert.alert('Error', 'Failed to delete contact.');
    }
  };

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Safety Profile</Text>
        <View style={styles.placeholder} />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Your Profile</Text>
        <View style={styles.profileRow}>
          <TextInput
            style={[styles.input, { flex: 1, marginBottom: 0 }]}
            placeholder="Your Name (for alerts)"
            placeholderTextColor={Colors.textDim}
            value={tempUserName}
            onChangeText={setTempUserName}
          />
          <TouchableOpacity style={styles.smallSaveBtn} onPress={saveUserName}>
            <Ionicons name="checkmark" size={20} color="#fff" />
          </TouchableOpacity>
        </View>
        <Text style={styles.helperText}>This name will be included in emergency SMS messages.</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Emergency Contacts</Text>
        <View style={styles.form}>
          <TextInput
            style={styles.input}
            placeholder="Contact Name"
            placeholderTextColor={Colors.textDim}
            value={name}
            onChangeText={setName}
          />
          <TextInput
            style={styles.input}
            placeholder="Phone Number"
            placeholderTextColor={Colors.textDim}
            keyboardType="phone-pad"
            value={phone}
            onChangeText={setPhone}
          />
          <TouchableOpacity style={styles.saveBtn} onPress={saveGuardian}>
            <Text style={styles.saveBtnText}>Save Contact</Text>
          </TouchableOpacity>
        </View>
      </View>

      <FlatList
        data={guardians}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
        ListEmptyComponent={
          <Text style={styles.emptyText}>No emergency contacts added yet</Text>
        }
        renderItem={({ item }) => (
          <View style={styles.listItem}>
            <View style={styles.listInfo}>
              <Text style={styles.listName}>{item.name}</Text>
              <Text style={styles.listPhone}>{item.phone}</Text>
            </View>
            <TouchableOpacity 
              style={styles.deleteBtn}
              onPress={() => deleteGuardian(item.id)}
            >
              <Ionicons name="trash-outline" size={20} color={Colors.danger} />
            </TouchableOpacity>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 60,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: Colors.surfaceHigh,
  },
  backBtn: {
    padding: 8,
    marginLeft: -8,
  },
  headerTitle: {
    ...Typography.lg,
    color: Colors.text,
    fontWeight: Typography.weightBold,
  },
  placeholder: {
    width: 40,
  },
  input: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.surfaceBorder,
    borderRadius: 12,
    height: 52,
    paddingHorizontal: 16,
    ...Typography.base,
    color: Colors.text,
    marginBottom: 12,
  },
  form: {
    padding: 20,
  },
  saveBtn: {
    backgroundColor: Colors.primary,
    height: 52,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
  },
  saveBtnText: {
    ...Typography.md,
    color: '#fff',
    fontWeight: Typography.weightBold,
  },
  listContainer: {
    padding: 20,
    paddingTop: 0,
  },
  emptyText: {
    ...Typography.base,
    color: Colors.textDim,
    textAlign: 'center',
    marginTop: 20,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.surface,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.surfaceBorder,
    marginBottom: 12,
  },
  listInfo: {
    flex: 1,
  },
  listName: {
    ...Typography.md,
    color: Colors.text,
    fontWeight: Typography.weightSemiBold,
  },
  listPhone: {
    ...Typography.sm,
    color: Colors.textMuted,
    marginTop: 4,
  },
  deleteBtn: {
    padding: 8,
    backgroundColor: Colors.dangerGlow,
    borderRadius: 8,
  },
  section: {
    marginTop: 10,
  },
  sectionTitle: {
    ...Typography.sm,
    color: Colors.primary,
    fontWeight: Typography.weightBold,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginLeft: 20,
    marginTop: 20,
    marginBottom: 8,
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    gap: 12,
  },
  smallSaveBtn: {
    backgroundColor: Colors.primary,
    width: 52,
    height: 52,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  helperText: {
    ...Typography.xs,
    color: Colors.textDim,
    marginLeft: 20,
    marginTop: 6,
  }
});
