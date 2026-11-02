/* ==========================================================================
   BİLEŞEN: AppNavigator.js
   AÇIKLAMA:
   Bu dosya uygulamanın genel navigasyon (ekranlar arası geçiş) omurgasını oluşturur.
   Ödev şartnamesine uygun olarak:
   1. "Liste" ve "Kaydedilenler (Tekrar Listem)" alt sekmelerde (Bottom Tab) yer alır.
   2. "Detay (Soru Çözümü)" ekranı ise bu sekmelerin üzerinde tam sayfa (Stack) olarak açılır.
   ========================================================================== */

// React ve Navigasyon için gerekli kütüphanelerin içe aktarılması
import React from 'react';
// NavigationContainer: Tüm navigasyon durumunu (state) yöneten en dış kapsayıcıdır. Uygulamada tek bir yerde kullanılır.
import { NavigationContainer } from '@react-navigation/native';
// createNativeStackNavigator: Ekranları üst üste açılan bir yığın (stack) şeklinde yönetir (push/pop mantığı).
import { createNativeStackNavigator } from '@react-navigation/native-stack';
// createBottomTabNavigator: Ekranın en altına sekme çubuğu (tab bar) yerleştiren navigasyon türüdür.
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

// Geliştirdiğimiz 3 ana ekran bileşeninin içeri aktarılması
import ListScreen from '../screens/ListScreen';
import DetailScreen from '../screens/DetailScreen';
import SavedScreen from '../screens/SavedScreen';

// Navigasyon nesnelerinin üretilmesi (Her ikisi de Navigator ve Screen bileşenleri sağlar)
const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

/* --------------------------------------------------------------------------
   1. BÖLÜM: ALT SEKME NAVİGASYONU (Bottom Tab Navigator)
   Kullanıcının Liste ve Kaydedilenler arasında hızlıca geçiş yapmasını sağlar.
   -------------------------------------------------------------------------- */
function HomeTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        // Üst başlık çubuğunun (header) arka plan rengi
        headerStyle: { backgroundColor: '#ffffff' },
        // Başlık metninin rengi
        headerTintColor: '#212529',
        // Seçili (aktif) sekmenin ikon/yazı rengi
        tabBarActiveTintColor: '#228be6',
        // Seçili olmayan (pasif) sekmenin rengi
        tabBarInactiveTintColor: '#868e96',
      }}
    >
      {/* 1. Sekme: API'den çekilen soruların listelendiği ana ekran */}
      <Tab.Screen
        name="QuestionList"
        component={ListScreen}
        options={{ title: 'Sorular' }} // Kullanıcının gördüğü sekme başlığı
      />

      {/* 2. Sekme: AsyncStorage'a kaydedilen "Tekrar Edeceğim Sorular" ekranı */}
      <Tab.Screen
        name="SavedQuestions"
        component={SavedScreen}
        options={{ title: 'Tekrar Listem' }}
      />
    </Tab.Navigator>
  );
}

/* --------------------------------------------------------------------------
   2. BÖLÜM: ANA NAVİGASYON (Stack Navigator & NavigationContainer)
   Alt sekmeleri ve üzerine açılacak olan Detay ekranını birleştiren ana yapı.
   -------------------------------------------------------------------------- */
export default function AppNavigator() {
  return (
    // Tüm navigasyon yapısını saran zorunlu kök bileşen
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: '#ffffff' },
          headerTintColor: '#212529',
        }}
      >
        {/*
          İç İçe Navigasyon (Nested Navigation):
          Alt sekmeler (HomeTabs) Stack'in ilk ekranı olarak tanımlanır.
          headerShown: false verilme sebebi, HomeTabs'in zaten kendi üst başlığı olmasıdır.
          Böylece ekranda çift başlık çubuğu görünmesi engellenir.
        */}
        <Stack.Screen
          name="MainTabs"
          component={HomeTabs}
          options={{ headerShown: false }}
        />

        {/*
          Detay Ekranı:
          Bir soruya tıklandığında alt sekmelerin üzerini tamamen kaplayarak açılır.
          Stack içinde olduğu için sol üstte otomatik olarak "Geri" butonu oluşur.
        */}
        <Stack.Screen
          name="Detail"
          component={DetailScreen}
          options={{ title: 'Soru Çözümü' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}