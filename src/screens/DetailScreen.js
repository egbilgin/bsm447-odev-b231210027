/* ==========================================================================
   BİLEŞEN: DetailScreen.js
   AÇIKLAMA:
   - Soru metnini ve karıştırılmış şıkları gösterir.
   - Tıklandığında doğru şıkkı yeşil, yanlış şıkkı kırmızı yapar.
   - AsyncStorage ile soruyu "Tekrar Listesi"ne kaydeder veya çıkarır.
   ========================================================================== */
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  Alert
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { decode } from 'html-entities';

const STORAGE_KEY = '@tekrar_edecegim_sorular';

export default function DetailScreen({ route }) {
  const { questionItem } = route.params;

  const [shuffledOptions, setShuffledOptions] = useState([]);
  const [selectedOption, setSelectedOption] = useState(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    // Şıkları birleştir ve karıştır
    const allOptions = [
      ...questionItem.incorrect_answers,
      questionItem.correct_answer,
    ].sort(() => Math.random() - 0.5);

    setShuffledOptions(allOptions);
    checkIfSaved();
  }, [questionItem]);

  const checkIfSaved = async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) {
        const list = JSON.parse(stored);
        const exists = list.some((item) => item.question === questionItem.question);
        setIsSaved(exists);
      }
    } catch (e) {
      console.error('Kayıt durumu kontrol edilemedi', e);
    }
  };

  const toggleSave = async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      let list = stored ? JSON.parse(stored) : [];

      if (isSaved) {
        list = list.filter((item) => item.question !== questionItem.question);
        setIsSaved(false);
      } else {
        list.push(questionItem);
        setIsSaved(true);
      }
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    } catch (e) {
      Alert.alert('Hata', 'Kayıt işlemi gerçekleştirilemedi.');
    }
  };

  const handleSelectOption = (option) => {
    if (isAnswered) return;
    setSelectedOption(option);
    setIsAnswered(true);
  };

  const getOptionStyle = (option) => {
    if (!isAnswered) return styles.optionButton;

    if (option === questionItem.correct_answer) {
      return [styles.optionButton, styles.correctOption];
    }
    if (option === selectedOption && option !== questionItem.correct_answer) {
      return [styles.optionButton, styles.wrongOption];
    }
    return [styles.optionButton, styles.neutralOption];
  };

  const getOptionTextStyle = (option) => {
    if (!isAnswered) return styles.optionText;
    if (option === questionItem.correct_answer || option === selectedOption) {
      return [styles.optionText, styles.highlightedOptionText];
    }
    return styles.optionText;
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.metaRow}>
          <Text style={styles.categoryText}>Kategori: {decode(questionItem.category)}</Text>
          <Text style={styles.difficultyText}>Zorluk: {questionItem.difficulty.toUpperCase()}</Text>
        </View>

        <Text style={styles.questionText}>{decode(questionItem.question)}</Text>

        <View style={styles.optionsContainer}>
          {shuffledOptions.map((opt, idx) => (
            <TouchableOpacity
              key={idx}
              style={getOptionStyle(opt)}
              onPress={() => handleSelectOption(opt)}
              disabled={isAnswered}
            >
              <Text style={getOptionTextStyle(opt)}>{decode(opt)}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {isAnswered && (
          <View style={styles.resultBanner}>
            <Text style={styles.resultText}>
              {selectedOption === questionItem.correct_answer
                ? ' Tebrikler, Doğru Cevap!'
                : ' Yanlış Cevap! Tekrar listesine ekleyerek pekiştirebilirsiniz.'}
            </Text>
          </View>
        )}

        <TouchableOpacity
          style={[styles.saveButton, isSaved ? styles.savedButtonState : null]}
          onPress={toggleSave}
        >
          <Text style={styles.saveButtonText}>
            {isSaved ? '✓ Tekrar Listesinden Çıkar' : '+ Tekrar Listeme Ekle'}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#ffffff' },
  content: { padding: 18, gap: 16 },
  metaRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  categoryText: { fontSize: 13, color: '#868e96', fontWeight: '600' },
  difficultyText: { fontSize: 13, color: '#495057', fontWeight: 'bold' },
  questionText: { fontSize: 18, fontWeight: '600', color: '#212529', lineHeight: 26 },
  optionsContainer: { gap: 10, marginTop: 10 },
  optionButton: {
    backgroundColor: '#f8f9fa',
    borderWidth: 1.5,
    borderColor: '#ced4da',
    borderRadius: 10,
    padding: 15,
  },
  correctOption: { backgroundColor: '#2b8a3e', borderColor: '#2b8a3e' },
  wrongOption: { backgroundColor: '#c92a2a', borderColor: '#c92a2a' },
  neutralOption: { opacity: 0.5 },
  optionText: { fontSize: 15, color: '#343a40', fontWeight: '500' },
  highlightedOptionText: { color: '#ffffff', fontWeight: 'bold' },
  resultBanner: {
    backgroundColor: '#f1f3f5',
    padding: 12,
    borderRadius: 8,
    marginTop: 6,
  },
  resultText: { textAlign: 'center', fontSize: 14, fontWeight: '600', color: '#495057' },
  saveButton: {
    backgroundColor: '#339af0',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 15,
  },
  savedButtonState: { backgroundColor: '#868e96' },
  saveButtonText: { color: '#ffffff', fontSize: 15, fontWeight: 'bold' },
});