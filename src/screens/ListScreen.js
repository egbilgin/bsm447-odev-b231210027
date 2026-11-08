/* ==========================================================================
   BİLEŞEN: ListScreen.js
   AÇIKLAMA:
   Open Trivia DB API'sinden "Bilim ve Doğa" kategorisindeki soruları çeker ve listeler.
   - Soru arama ve anlık filtreleme içerir.
   - Ek Kural 8: Yapılan son 5 arama çip olarak gösterilir, tek tek silinebilir (✕)
     ve AsyncStorage'da kalıcı saklanır.
   ========================================================================== */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
  SafeAreaView
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { decode } from 'html-entities';

const API_URL = 'https://opentdb.com/api.php?amount=30&category=17';
const SEARCH_HISTORY_KEY = '@son_aramalar_k11';

export default function ListScreen({ navigation }) {
  const [questions, setQuestions] = useState([]);
  const [filteredQuestions, setFilteredQuestions] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [recentSearches, setRecentSearches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState(null);

  // Soruları API'den çeken fonksiyon
  const fetchQuestions = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const response = await fetch(API_URL);
      const data = await response.json();

      if (data.response_code === 5) {
        setErrorMsg('İstek sınırı aşıldı. Lütfen birkaç saniye sonra tekrar deneyin.');
      } else if (data.results && data.results.length > 0) {
        setQuestions(data.results);
        setFilteredQuestions(data.results);
      } else {
        setErrorMsg('Sorular yüklenemedi.');
      }
    } catch (err) {
      setErrorMsg('Bağlantı hatası! Lütfen internet bağlantınızı kontrol edin.');
    } finally {
      setLoading(false);
    }
  };

  // Son aramaları yerel hafızadan okuma
  const loadRecentSearches = async () => {
    try {
      const stored = await AsyncStorage.getItem(SEARCH_HISTORY_KEY);
      if (stored) {
        setRecentSearches(JSON.parse(stored));
      }
    } catch (e) {
      console.error('Arama geçmişi okunamadı', e);
    }
  };

  useEffect(() => {
    fetchQuestions();
    loadRecentSearches();
  }, []);

  // Anlık arama/süzme fonksiyonu
  const handleSearch = (text) => {
    setSearchQuery(text);
    if (!text.trim()) {
      setFilteredQuestions(questions);
      return;
    }
    const filtered = questions.filter((item) =>
      decode(item.question).toLowerCase().includes(text.toLowerCase())
    );
    setFilteredQuestions(filtered);
  };

  // Ek Kural 8: Yapılan aramayı son 5 aramaya ekleyip AsyncStorage'a yazma
  const saveRecentSearch = async (text) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    try {
      const updated = [
        trimmed,
        ...recentSearches.filter((item) => item.toLowerCase() !== trimmed.toLowerCase()),
      ].slice(0, 5);

      setRecentSearches(updated);
      await AsyncStorage.setItem(SEARCH_HISTORY_KEY, JSON.stringify(updated));
    } catch (e) {
      console.error('Arama kaydedilemedi', e);
    }
  };

  // Tekil arama silme fonksiyonu (✕ basılınca)
  const removeRecentSearch = async (termToRemove) => {
    try {
      const updated = recentSearches.filter((item) => item !== termToRemove);
      setRecentSearches(updated);
      await AsyncStorage.setItem(SEARCH_HISTORY_KEY, JSON.stringify(updated));
    } catch (e) {
      console.error('Arama silinemedi', e);
    }
  };

  // Çipe basıldığında o aramayı çalıştırma
  const handleChipPress = (term) => {
    setSearchQuery(term);
    handleSearch(term);
  };

  // Arama kutusunu temizleme butonu
  const handleClearSearch = () => {
    setSearchQuery('');
    setFilteredQuestions(questions);
  };

  const getDifficultyColor = (diff) => {
    switch (diff) {
      case 'easy':
        return '#2ecc71';
      case 'medium':
        return '#f39c12';
      case 'hard':
        return '#e74c3c';
      default:
        return '#95a5a6';
    }
  };

  const renderItem = ({ item, index }) => (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={0.7}
      onPress={() => navigation.navigate('Detail', { questionItem: item })}
    >
      <View style={styles.cardHeader}>
        <View
          style={[
            styles.badge,
            { backgroundColor: getDifficultyColor(item.difficulty) },
          ]}
        >
          <Text style={styles.badgeText}>{item.difficulty.toUpperCase()}</Text>
        </View>
        <Text style={styles.indexText}>#{index + 1}</Text>
      </View>
      <Text style={styles.questionText}>{decode(item.question)}</Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Üst Arama Kutusu */}
      <View style={styles.header}>
        <View style={styles.searchBoxContainer}>
          <TextInput
            style={styles.searchInput}
            placeholder="Bilim & Doğa sorularında ara..."
            value={searchQuery}
            onChangeText={handleSearch}
            onSubmitEditing={() => saveRecentSearch(searchQuery)}
            returnKeyType="search"
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={handleClearSearch} style={styles.clearButton}>
              <Text style={styles.clearButtonText}>✕</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Ek Kural 8: Son 5 Arama Çipleri (Silme '✕' Butonlu) */}
        {recentSearches.length > 0 && (
          <View style={styles.recentSection}>
            <Text style={styles.recentTitle}>Son Aramalar:</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.chipsContent}
            >
              {recentSearches.map((term, index) => (
                <View key={index} style={styles.chipContainer}>
                  {/* Kelimeye basınca arama kutusuna yazar */}
                  <TouchableOpacity
                    style={styles.chipTextWrapper}
                    onPress={() => handleChipPress(term)}
                  >
                    <Text style={styles.chipText}>{term}</Text>
                  </TouchableOpacity>

                  {/* Minik ✕ butonuna basınca geçmişten siler */}
                  <TouchableOpacity
                    style={styles.chipDeleteBtn}
                    onPress={() => removeRecentSearch(term)}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  >
                    <Text style={styles.chipDeleteText}>✕</Text>
                  </TouchableOpacity>
                </View>
              ))}
            </ScrollView>
          </View>
        )}

        {!loading && !errorMsg && (
          <Text style={styles.countText}>
            {filteredQuestions.length} soru listeleniyor
          </Text>
        )}
      </View>

      {/* Liste Alanı */}
      {loading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#228be6" />
          <Text style={styles.loadingText}>Sorular hazırlanıyor...</Text>
        </View>
      ) : errorMsg ? (
        <View style={styles.centerContainer}>
          <Text style={styles.errorText}>{errorMsg}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={fetchQuestions}>
            <Text style={styles.retryButtonText}>Tekrar Dene</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={filteredQuestions}
          keyExtractor={(item) => item.question}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <View style={styles.centerContainer}>
              <Text style={styles.emptyText}>Aradığınız kriterde soru bulunamadı.</Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fa' },
  header: {
    padding: 14,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderColor: '#e9ecef',
  },
  searchBoxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f1f3f5',
    borderRadius: 10,
    paddingHorizontal: 12,
  },
  searchInput: {
    flex: 1,
    height: 44,
    fontSize: 15,
    color: '#212529',
  },
  clearButton: {
    padding: 6,
  },
  clearButtonText: {
    color: '#868e96',
    fontSize: 14,
    fontWeight: 'bold',
  },
  recentSection: { marginTop: 10 },
  recentTitle: { fontSize: 12, color: '#868e96', marginBottom: 6, fontWeight: '600' },
  chipsContent: { gap: 8, paddingVertical: 2 },
  chipContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#e7f5ff',
    borderColor: '#a5d8ff',
    borderWidth: 1,
    borderRadius: 16,
    paddingLeft: 10,
    paddingRight: 6,
    paddingVertical: 4,
  },
  chipTextWrapper: {
    marginRight: 6,
  },
  chipText: {
    color: '#1c7ed6',
    fontSize: 13,
    fontWeight: '500',
  },
  chipDeleteBtn: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#d0ebff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipDeleteText: {
    color: '#1c7ed6',
    fontSize: 10,
    fontWeight: 'bold',
    lineHeight: 12,
  },
  countText: { marginTop: 8, fontSize: 12, color: '#adb5bd', fontStyle: 'italic' },
  listContent: { padding: 14, gap: 12 },
  card: {
    backgroundColor: '#ffffff',
    padding: 16,
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 2 },
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6 },
  badgeText: { color: '#ffffff', fontSize: 11, fontWeight: 'bold' },
  indexText: { color: '#adb5bd', fontSize: 12, fontWeight: 'bold' },
  questionText: { fontSize: 15, color: '#212529', lineHeight: 22, fontWeight: '500' },
  centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  loadingText: { marginTop: 12, color: '#495057', fontSize: 14 },
  errorText: { color: '#e03131', textAlign: 'center', fontSize: 15, marginBottom: 12 },
  retryButton: { backgroundColor: '#228be6', paddingHorizontal: 20, paddingVertical: 10, borderRadius: 8 },
  retryButtonText: { color: '#ffffff', fontWeight: 'bold' },
  emptyText: { color: '#868e96', fontSize: 15 },
});