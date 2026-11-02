/*İşlevi: Open Trivia DB'den Bilim & Doğa sorularını çeker (category=17).   

Ek Kural 8: Yapılan aramaları diziye ekler (en fazla 5 arama) ve arama çubuğunun altında yatay çip (badge) olarak listeler.   

Rate limit (response_code: 5) durumunda uyarı ve yeniden deneme mekanizması içerir.   
*/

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
import { decode } from 'html-entities';

const API_URL = 'https://opentdb.com/api.php?amount=30&category=17';

export default function ListScreen({ navigation }) {
  const [questions, setQuestions] = useState([]);
  const [filteredQuestions, setFilteredQuestions] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [recentSearches, setRecentSearches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState(null);

  const fetchQuestions = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const response = await fetch(API_URL);
      const data = await response.json();

      if (data.response_code === 5) {
        setErrorMsg('İstek sınırı aşıldı. Lütfen birkaç saniye sonra tekrar deneyin.');
      } else if (data.results) {
        setQuestions(data.results);
        setFilteredQuestions(data.results);
      } else {
        setErrorMsg('Sorular yüklenemedi.');
      }
    } catch (err) {
      setErrorMsg('Bağlantı hatası oluştu. İnternetinizi kontrol edin.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQuestions();
  }, []);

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

  // Ek Kural 8: Arama gönderildiğinde son 5 aramaya ekle
  const saveRecentSearch = (text) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    setRecentSearches((prev) => {
      const filtered = prev.filter((item) => item.toLowerCase() !== trimmed.toLowerCase());
      return [trimmed, ...filtered].slice(0, 5);
    });
  };

  const handleChipPress = (term) => {
    setSearchQuery(term);
    handleSearch(term);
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

  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={styles.card}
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
      </View>
      <Text style={styles.questionText}>{decode(item.question)}</Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TextInput
          style={styles.searchInput}
          placeholder="Sorularda ara..."
          value={searchQuery}
          onChangeText={handleSearch}
          onSubmitEditing={() => saveRecentSearch(searchQuery)}
          returnKeyType="search"
          clearButtonMode="while-editing"
        />

        {/* Ek Kural 8: Son 5 Arama Çipleri */}
        {recentSearches.length > 0 && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.chipsContainer}
            contentContainerStyle={styles.chipsContent}
          >
            {recentSearches.map((term, index) => (
              <TouchableOpacity
                key={index}
                style={styles.chip}
                onPress={() => handleChipPress(term)}
              >
                <Text style={styles.chipText}>{term}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}
      </View>

      {loading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#2c3e50" />
          <Text style={styles.loadingText}>Sorular yükleniyor...</Text>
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
              <Text style={styles.emptyText}>Aranan kriterde soru bulunamadı.</Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fa' },
  header: { padding: 12, backgroundColor: '#ffffff', borderBottomWidth: 1, borderColor: '#e9ecef' },
  searchInput: {
    height: 44,
    backgroundColor: '#f1f3f5',
    borderRadius: 8,
    paddingHorizontal: 12,
    fontSize: 16,
  },
  chipsContainer: { marginTop: 8 },
  chipsContent: { gap: 6, paddingVertical: 4 },
  chip: {
    backgroundColor: '#e3fafc',
    borderColor: '#99e9f2',
    borderWidth: 1,
    paddingVertical: 5,
    paddingHorizontal: 12,
    borderRadius: 16,
  },
  chipText: { color: '#0c8599', fontSize: 13, fontWeight: '500' },
  listContent: { padding: 12, gap: 10 },
  card: {
    backgroundColor: '#ffffff',
    padding: 16,
    borderRadius: 10,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'flex-start', marginBottom: 8 },
  badge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4 },
  badgeText: { color: '#fff', fontSize: 11, fontWeight: 'bold' },
  questionText: { fontSize: 15, color: '#212529', lineHeight: 22 },
  centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  loadingText: { marginTop: 10, color: '#495057' },
  errorText: { color: '#e03131', textAlign: 'center', fontSize: 15, marginBottom: 12 },
  retryButton: { backgroundColor: '#228be6', paddingHorizontal: 18, paddingVertical: 9, borderRadius: 6 },
  retryButtonText: { color: '#fff', fontWeight: 'bold' },
  emptyText: { color: '#868e96', fontSize: 15 },
});