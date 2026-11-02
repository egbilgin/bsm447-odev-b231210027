/*
İşlevi: AsyncStorage'a kaydedilen soruları "Tekrar Edeceğim Sorular" sekmesinde listeler.   

Sekmeye her geçildiğinde useFocusEffect ile listeyi günceller.
*/
import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import { decode } from 'html-entities';

const STORAGE_KEY = '@tekrar_edecegim_sorular';

export default function SavedScreen({ navigation }) {
  const [savedQuestions, setSavedQuestions] = useState([]);

  const loadSaved = async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) {
        setSavedQuestions(JSON.parse(stored));
      } else {
        setSavedQuestions([]);
      }
    } catch (e) {
      console.error(e);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadSaved();
    }, [])
  );

  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => navigation.navigate('Detail', { questionItem: item })}
    >
      <Text style={styles.badgeText}>{item.difficulty.toUpperCase()}</Text>
      <Text style={styles.questionText}>{decode(item.question)}</Text>
      <Text style={styles.subText}>Tekrar çözmek için dokunun →</Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={savedQuestions}
        keyExtractor={(item) => item.question}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyTitle}>Henüz soru kaydetmediniz.</Text>
            <Text style={styles.emptySubtitle}>
              Detay ekranındaki "Tekrar Listeme Ekle" butonunu kullanarak buraya soru ekleyebilirsiniz.
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fa' },
  listContent: { padding: 12, gap: 10 },
  card: {
    backgroundColor: '#ffffff',
    padding: 16,
    borderRadius: 10,
    borderLeftWidth: 4,
    borderLeftColor: '#339af0',
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  badgeText: { fontSize: 11, fontWeight: 'bold', color: '#339af0', marginBottom: 4 },
  questionText: { fontSize: 15, color: '#212529', lineHeight: 22 },
  subText: { fontSize: 12, color: '#868e96', marginTop: 8 },
  emptyContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', marginTop: 80, padding: 20 },
  emptyTitle: { fontSize: 16, fontWeight: 'bold', color: '#495057', marginBottom: 6 },
  emptySubtitle: { fontSize: 13, color: '#868e96', textAlign: 'center', lineHeight: 18 },
});