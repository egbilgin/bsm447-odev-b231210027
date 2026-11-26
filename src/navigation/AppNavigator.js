/* ==========================================================================
   BİLEŞEN: AppNavigator.js
   AÇIKLAMA:
   Bu dosya uygulamanın genel navigasyon (ekranlar arası geçiş) omurgasını oluşturur.
   Ödev şartnamesine uygun olarak:
   1. "Liste" ve "Kaydedilenler (Tekrar Listem)" alt sekmelerde (Bottom Tab) yer alır.
   2. "Detay (Soru Çözümü)" ekranı ise bu sekmelerin üzerinde tam sayfa (Stack) olarak açılır.
   ========================================================================== */

import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

import ListScreen from '../screens/ListScreen';
import DetailScreen from '../screens/DetailScreen';
import SavedScreen from '../screens/SavedScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

/* --------------------------------------------------------------------------
   1. BÖLÜM: ALT SEKME NAVİGASYONU (Bottom Tab Navigator)
   Kullanıcının Liste ve Kaydedilenler arasında hızlıca geçiş yapmasını sağlar.
   -------------------------------------------------------------------------- */
function HomeTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerStyle: { backgroundColor: '#ffffff' },
        headerTintColor: '#212529',
        headerTitleStyle: { fontWeight: 'bold', fontSize: 17 },
        tabBarActiveTintColor: '#228be6',
        tabBarInactiveTintColor: '#868e96',
        tabBarLabelStyle: { fontSize: 12, fontWeight: '600' },
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;

          if (route.name === 'QuestionList') {
            iconName = focused ? 'list-circle' : 'list-circle-outline';
          } else if (route.name === 'SavedQuestions') {
            iconName = focused ? 'bookmark' : 'bookmark-outline';
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen
        name="QuestionList"
        component={ListScreen}
        options={{
          title: 'Bilim & Doğa Soruları',
          tabBarLabel: 'Sorular',
        }}
      />

      <Tab.Screen
        name="SavedQuestions"
        component={SavedScreen}
        options={{
          title: 'Tekrar Listem',
          tabBarLabel: 'Tekrar Listem',
        }}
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
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: '#ffffff' },
          headerTintColor: '#212529',
          headerTitleStyle: { fontWeight: 'bold', fontSize: 17 },
        }}
      >
        <Stack.Screen
          name="MainTabs"
          component={HomeTabs}
          options={{ headerShown: false }}
        />

        <Stack.Screen
          name="Detail"
          component={DetailScreen}
          options={{
            title: 'Soru Çözümü',
            headerBackTitle: 'Geri',
          }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}