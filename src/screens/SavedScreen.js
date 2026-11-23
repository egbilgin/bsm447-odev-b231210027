/* ==========================================================================
   BİLEŞEN: SavedScreen.js
   AÇIKLAMA:
   Kullanıcının "Tekrar Listem"e eklediği soruları AsyncStorage üzerinden okur ve listeler.
   - DetailScreen ile aynı anahtarı (@tekrar_edecegim_sorular) kullanır.
   - Ekran her odaklandığında (useFocusEffect) güncel listeyi yükler.
   - Kartların sol kenarında zorluk derecesine göre renk şeridi gösterir.
   - Toplam kayıtlı soru sayacını ve onay uyarılı "Listeyi Temizle" butonunu içerir.
   ========================================================================== */

import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Alert,
  SafeAreaView
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import { decode } from 'html-entities';

const STORAGE_KEY = '@tekrar_edecegim_sorular';

export default function SavedScreen({ navigation }) {
  const [savedQuestions, setSavedQuestions] = useState([]);

  // Ekran her odaklandığında kayıtlı soruları AsyncStorage'dan okuma
  const loadSavedQuestions = async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) {
        setSavedQuestions(JSON.parse(stored));
      } else {
        setSavedQuestions([]);
      }
    } catch (e) {
      console.error('Kayıtlı sorular okunamadı:', e);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadSavedQuestions();
    }, [])
  );

  // Tek bir soruyu listeden çıkarma
  const removeSingleQuestion = async (questionText) => {
    try {
      const updated = savedQuestions.filter((item) => item.question !== questionText);
      setSavedQuestions(updated);
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch (e) {
      console.error('Soru silinemedi:', e);
    }
  };

  // Onay uyarılı "Listeyi Temizle" fonksiyonu
  const handleClearAll = () => {
    Alert.alert(
      'Listeyi Temizle',
      'Tekrar listenizdeki tüm soruları silmek istediğinize emin misiniz?',
      [
        { text: 'Vazgeç', style: 'cancel' },
        {
          text: 'Tümünü Sil',
          style: 'destructive',
          onPress: async () => {
            try {
              await AsyncStorage.removeItem(STORAGE_KEY);
              setSavedQuestions([]);
            } catch (e) {
              console.error('Liste temizlenemedi:', e);
            }
          },
        },
      ]
    );
  };

  // Zorluk derecesine göre renk belirleme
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

  const renderItem = ({ item }) => {
    const diffColor = getDifficultyColor(item.difficulty);

    return (
      <TouchableOpacity
        style={[styles.card, { borderLeftColor: diffColor }]}
        activeOpacity={0.7}
        onPress={() => navigation.navigate('Detail', { questionItem: item })}
      >
        <View style={styles.cardHeader}>
          <View style={[styles.badge, { backgroundColor: diffColor }]}>
            <Text style={styles.badgeText}>{item.difficulty.toUpperCase()}</Text>
          </View>

          <TouchableOpacity
            style={styles.removeBtn}
            onPress={() => removeSingleQuestion(item.question)}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Text style={styles.removeBtnText}>✕</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.questionText}>{decode(item.question)}</Text>
        <Text style={styles.tapHint}>Tekrar çözmek için dokunun →</Text>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Üst Bilgi ve Toplu Temizleme Çubuğu */}
      {savedQuestions.length > 0 && (
        <View style={styles.topBar}>
          <Text style={styles.counterText}>
            Toplam <Text style={styles.counterBold}>{savedQuestions.length}</Text> soru tekrar edilmeyi bekliyor
          </Text>

          <TouchableOpacity style={styles.clearAllBtn} onPress={handleClearAll}>
            <Text style={styles.clearAllText}>Listeyi Temizle</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Kayıtlı Sorular Listesi veya Boş Durum Ekranı */}
      <FlatList
        data={savedQuestions}
        keyExtractor={(item) => item.question}
        renderItem={renderItem}
        contentContainerStyle={
          savedQuestions.length === 0 ? styles.emptyListContainer : styles.listContent
        }
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <View style={styles.emptyIconCircle}>
              <Text style={styles.emptyIcon}>📚</Text>
            </View>
            <Text style={styles.emptyTitle}>Tekrar Listeniz Henüz Boş</Text>
            <Text style={styles.emptySubtitle}>
              Sorular ekranından zorlandığınız veya tekrar etmek istediğiniz soruları listenize ekleyebilirsiniz.
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderColor: '#e9ecef',
  },
  counterText: {
    fontSize: 13,
    color: '#495057',
    flex: 1,
  },
  counterBold: {
    fontWeight: 'bold',
    color: '#1c7ed6',
  },
  clearAllBtn: {
    backgroundColor: '#fff5f5',
    borderColor: '#ffc9c9',
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    marginLeft: 8,
  },
  clearAllText: {
    color: '#e03131',
    fontSize: 12,
    fontWeight: '600',
  },
  listContent: {
    padding: 14,
    gap: 12,
  },
  card: {
    backgroundColor: '#ffffff',
    padding: 16,
    borderRadius: 12,
    borderLeftWidth: 5,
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
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  badgeText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: 'bold',
  },
  removeBtn: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#f1f3f5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeBtnText: {
    color: '#868e96',
    fontSize: 12,
    fontWeight: 'bold',
  },
  questionText: {
    fontSize: 15,
    color: '#212529',
    lineHeight: 22,
    fontWeight: '500',
  },
  tapHint: {
    marginTop: 10,
    fontSize: 12,
    color: '#228be6',
    fontWeight: '500',
  },
  emptyListContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  emptyBox: {
    alignItems: 'center',
    maxWidth: 300,
  },
  emptyIconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#e7f5ff',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  emptyIcon: {
    fontSize: 32,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#212529',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#868e96',
    textAlign: 'center',
    lineHeight: 20,
  },
});