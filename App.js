/* ==========================================================================
   DOSYA: App.js
   AÇIKLAMA:
   Uygulamanın ana giriş noktasıdır (Root Component).
   Uygulama ilk açıldığında Expo bu dosyayı çalıştırır.
   Burada cihazın durum çubuğu (StatusBar) ayarlanır ve tüm ekran geçişlerini
   yönetecek olan AppNavigator bileşeni ekrana basılır.
   ========================================================================== */

// React kütüphanesini bileşen oluşturabilmek için içe aktarıyoruz
import React from 'react';

// Expo StatusBar: Telefonun en üstündeki saat, pil, Wi-Fi gibi sistem simgelerini yönetir
import { StatusBar } from 'expo-status-bar';

// Tab ve Stack navigasyon yapısını kurduğumuz ana navigatör dosyası
import AppNavigator from './src/navigation/AppNavigator';

export default function App() {
  return (
    /*
      React Fragment (<> ... </>):
      JSX kurallarına göre bir fonksiyon yalnızca tek bir kök eleman döndürebilir.
      Ekstra ve gereksiz bir <View> etiketi oluşturup bellek harcamamak için 
      boş fragment (<>...</>) kullanılır.
    */
    <>
      {/*
        style="dark": 
        Telefonun en üstündeki durum çubuğu simgelerini (saat, şarj vb.) koyu renk yapar.
        Uygulama arka planımız açık renk olduğu için simgelerin okunabilirliğini sağlar.
      */}
      <StatusBar style="dark" />

      {/*
        AppNavigator: 
        Uygulamanın alt sekmelerini (Sorular, Tekrar Listem) ve 
        detay ekranını içeren tüm ekran hiyerarşisini ekranda görüntüler.
      */}
      <AppNavigator />
    </>
  );
}

/*Soru: App.js dosyasına neden ekran kodlarını doğrudan yazmadın da AppNavigator çağırıyorsun?
Cevap: Kodun okunabilirliği ve sorumlulukların ayrılması (Separation of Concerns) ilkesi gereği navigasyon mimarisini ayrı bir dosyada topladım. App.js sadece uygulamanın giriş kapısı görevi görür.
Soru: <> ... </> (Fragment) neden kullandın, <View> kullansaydın ne olurdu?
Cevap: React'te birden fazla bileşeni (StatusBar ve AppNavigator) yan yana döndürebilmek için bir kapsayıcı gerekir. <View> kullansaydık telefonda gereksiz bir native layout katmanı oluşurdu. Fragment ise DOM/View ağacına fazladan düğüm eklemeden elemanları sarmalar.*/