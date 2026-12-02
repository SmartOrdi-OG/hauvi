/** Texte für Meldungen (Phase 3). Deutsch ist Quelle. Wird in strings.ts eingemischt. */
export const ticketsDe = {
  reportIssue: 'Schaden melden',
  myReports: 'Meine Meldungen',
  works: 'Arbeiten im Haus',
  category: 'Was ist kaputt?',
  catWater: 'Wasser',
  catElectricity: 'Strom',
  catDoorLock: 'Tür / Schloss',
  catElevator: 'Lift',
  catHeating: 'Heizung',
  catCleaning: 'Sauberkeit',
  catOther: 'Anderes',
  where: 'Wo?',
  myFlat: 'In meiner Wohnung',
  commonArea: 'Allgemeinbereich (z. B. Keller, Stiegenhaus)',
  locationPlaceholder: 'z. B. Keller, 2. Stock',
  describe: 'Beschreibung',
  urgentLabel: 'Dringend',
  urgentHint: 'Bei Gefahr bitte den Notfall-Button verwenden – nicht hier melden.',
  photos: 'Fotos (max. 3)',
  addPhoto: 'Foto hinzufügen',
  removePhoto: 'Entfernen',
  sendReport: 'Meldung senden',
  reportSent: 'Danke! Deine Meldung ist eingegangen.',
  statusOpen: 'Eingegangen',
  statusInProgress: 'In Arbeit',
  statusDone: 'Erledigt',
  scheduled: 'Termin',
  expectedDone: 'Voraussichtlich fertig',
  history: 'Verlauf',
  noReports: 'Du hast noch nichts gemeldet.',
  noWorks: 'Gerade keine Arbeiten im Haus.',
  photoFailed: 'Ein Foto konnte nicht hochgeladen werden.',
  noteFromManagement: 'Nachricht der Verwaltung',
}

type T = Partial<Record<keyof typeof ticketsDe, string>>

export const ticketsEn: T = {
  reportIssue: 'Report a problem', myReports: 'My reports', works: 'Work in the building', category: 'What is broken?',
  catWater: 'Water', catElectricity: 'Electricity', catDoorLock: 'Door / lock', catElevator: 'Lift', catHeating: 'Heating',
  catCleaning: 'Cleanliness', catOther: 'Other', where: 'Where?', myFlat: 'In my flat', commonArea: 'Common area (e.g. basement, stairwell)',
  locationPlaceholder: 'e.g. basement, 2nd floor', describe: 'Description', urgentLabel: 'Urgent',
  urgentHint: 'If there is danger, please use the emergency button – do not report here.', photos: 'Photos (max. 3)',
  addPhoto: 'Add photo', removePhoto: 'Remove', sendReport: 'Send report', reportSent: 'Thank you! Your report has been received.',
  statusOpen: 'Received', statusInProgress: 'In progress', statusDone: 'Done', scheduled: 'Appointment', expectedDone: 'Expected completion',
  history: 'History', noReports: 'You have not reported anything yet.', noWorks: 'No work in the building right now.',
  photoFailed: 'A photo could not be uploaded.', noteFromManagement: 'Message from the management',
}

export const ticketsAr: T = {
  reportIssue: 'الإبلاغ عن عطل', myReports: 'بلاغاتي', works: 'أعمال في المبنى', category: 'ما الذي تعطّل؟',
  catWater: 'مياه', catElectricity: 'كهرباء', catDoorLock: 'باب / قفل', catElevator: 'مصعد', catHeating: 'تدفئة',
  catCleaning: 'نظافة', catOther: 'أخرى', where: 'أين؟', myFlat: 'في شقتي', commonArea: 'مكان مشترك (مثل القبو أو الدرج)',
  locationPlaceholder: 'مثلاً: القبو، الطابق الثاني', describe: 'الوصف', urgentLabel: 'عاجل',
  urgentHint: 'في حالة الخطر استخدم زر الطوارئ – لا تبلّغ هنا.', photos: 'صور (حتى 3)',
  addPhoto: 'إضافة صورة', removePhoto: 'حذف', sendReport: 'إرسال البلاغ', reportSent: 'شكراً! تم استلام بلاغك.',
  statusOpen: 'تم الاستلام', statusInProgress: 'قيد التنفيذ', statusDone: 'تم الإنجاز', scheduled: 'الموعد', expectedDone: 'الانتهاء المتوقع',
  history: 'السجل', noReports: 'لم تبلّغ عن شيء بعد.', noWorks: 'لا توجد أعمال في المبنى حالياً.',
  photoFailed: 'تعذّر رفع إحدى الصور.', noteFromManagement: 'رسالة من الإدارة',
}

export const ticketsTr: T = {
  reportIssue: 'Arıza bildir', myReports: 'Bildirimlerim', works: 'Binadaki çalışmalar', category: 'Ne bozuk?',
  catWater: 'Su', catElectricity: 'Elektrik', catDoorLock: 'Kapı / kilit', catElevator: 'Asansör', catHeating: 'Isıtma',
  catCleaning: 'Temizlik', catOther: 'Diğer', where: 'Nerede?', myFlat: 'Dairemde', commonArea: 'Ortak alan (ör. bodrum, merdiven)',
  locationPlaceholder: 'ör. bodrum, 2. kat', describe: 'Açıklama', urgentLabel: 'Acil',
  urgentHint: 'Tehlike varsa lütfen acil durum düğmesini kullanın – buradan bildirmeyin.', photos: 'Fotoğraflar (en fazla 3)',
  addPhoto: 'Fotoğraf ekle', removePhoto: 'Kaldır', sendReport: 'Bildirimi gönder', reportSent: 'Teşekkürler! Bildiriminiz alındı.',
  statusOpen: 'Alındı', statusInProgress: 'Çalışılıyor', statusDone: 'Tamamlandı', scheduled: 'Randevu', expectedDone: 'Tahmini bitiş',
  history: 'Geçmiş', noReports: 'Henüz bir şey bildirmediniz.', noWorks: 'Şu an binada çalışma yok.',
  photoFailed: 'Bir fotoğraf yüklenemedi.', noteFromManagement: 'Yönetimden mesaj',
}

export const ticketsBs: T = {
  reportIssue: 'Prijavi kvar', myReports: 'Moje prijave', works: 'Radovi u zgradi', category: 'Šta je pokvareno?',
  catWater: 'Voda', catElectricity: 'Struja', catDoorLock: 'Vrata / brava', catElevator: 'Lift', catHeating: 'Grijanje',
  catCleaning: 'Čistoća', catOther: 'Ostalo', where: 'Gdje?', myFlat: 'U mom stanu', commonArea: 'Zajednički prostor (npr. podrum, stubište)',
  locationPlaceholder: 'npr. podrum, 2. sprat', describe: 'Opis', urgentLabel: 'Hitno',
  urgentHint: 'Ako postoji opasnost, koristi dugme za hitne slučajeve – ne prijavljuj ovdje.', photos: 'Fotografije (najviše 3)',
  addPhoto: 'Dodaj fotografiju', removePhoto: 'Ukloni', sendReport: 'Pošalji prijavu', reportSent: 'Hvala! Tvoja prijava je primljena.',
  statusOpen: 'Primljeno', statusInProgress: 'U toku', statusDone: 'Završeno', scheduled: 'Termin', expectedDone: 'Očekivani završetak',
  history: 'Tok', noReports: 'Još ništa nisi prijavio/la.', noWorks: 'Trenutno nema radova u zgradi.',
  photoFailed: 'Jedna fotografija nije mogla biti postavljena.', noteFromManagement: 'Poruka upravitelja',
}

export const ticketsRo: T = {
  reportIssue: 'Raportează o defecțiune', myReports: 'Raportările mele', works: 'Lucrări în clădire', category: 'Ce s-a stricat?',
  catWater: 'Apă', catElectricity: 'Curent', catDoorLock: 'Ușă / încuietoare', catElevator: 'Lift', catHeating: 'Încălzire',
  catCleaning: 'Curățenie', catOther: 'Altceva', where: 'Unde?', myFlat: 'În locuința mea', commonArea: 'Spațiu comun (ex. pivniță, casa scării)',
  locationPlaceholder: 'ex. pivniță, etajul 2', describe: 'Descriere', urgentLabel: 'Urgent',
  urgentHint: 'Dacă există pericol, folosește butonul de urgență – nu raporta aici.', photos: 'Fotografii (max. 3)',
  addPhoto: 'Adaugă fotografie', removePhoto: 'Elimină', sendReport: 'Trimite raportarea', reportSent: 'Mulțumim! Raportarea ta a fost primită.',
  statusOpen: 'Primit', statusInProgress: 'În lucru', statusDone: 'Rezolvat', scheduled: 'Programare', expectedDone: 'Finalizare estimată',
  history: 'Istoric', noReports: 'Încă nu ai raportat nimic.', noWorks: 'Momentan nu sunt lucrări în clădire.',
  photoFailed: 'O fotografie nu a putut fi încărcată.', noteFromManagement: 'Mesaj de la administrație',
}

export const ticketsPl: T = {
  reportIssue: 'Zgłoś usterkę', myReports: 'Moje zgłoszenia', works: 'Prace w budynku', category: 'Co jest zepsute?',
  catWater: 'Woda', catElectricity: 'Prąd', catDoorLock: 'Drzwi / zamek', catElevator: 'Winda', catHeating: 'Ogrzewanie',
  catCleaning: 'Czystość', catOther: 'Inne', where: 'Gdzie?', myFlat: 'W moim mieszkaniu', commonArea: 'Część wspólna (np. piwnica, klatka schodowa)',
  locationPlaceholder: 'np. piwnica, 2. piętro', describe: 'Opis', urgentLabel: 'Pilne',
  urgentHint: 'W razie zagrożenia użyj przycisku awaryjnego – nie zgłaszaj tutaj.', photos: 'Zdjęcia (maks. 3)',
  addPhoto: 'Dodaj zdjęcie', removePhoto: 'Usuń', sendReport: 'Wyślij zgłoszenie', reportSent: 'Dziękujemy! Twoje zgłoszenie dotarło.',
  statusOpen: 'Przyjęte', statusInProgress: 'W realizacji', statusDone: 'Załatwione', scheduled: 'Termin', expectedDone: 'Przewidywane zakończenie',
  history: 'Historia', noReports: 'Nic jeszcze nie zgłosiłeś(-aś).', noWorks: 'Obecnie brak prac w budynku.',
  photoFailed: 'Nie udało się przesłać zdjęcia.', noteFromManagement: 'Wiadomość od zarządcy',
}

export const ticketsUk: T = {
  reportIssue: 'Повідомити про несправність', myReports: 'Мої заявки', works: 'Роботи в будинку', category: 'Що зламалося?',
  catWater: 'Вода', catElectricity: 'Електрика', catDoorLock: 'Двері / замок', catElevator: 'Ліфт', catHeating: 'Опалення',
  catCleaning: 'Чистота', catOther: 'Інше', where: 'Де?', myFlat: 'У моїй квартирі', commonArea: 'Спільна зона (напр. підвал, сходи)',
  locationPlaceholder: 'напр. підвал, 2-й поверх', describe: 'Опис', urgentLabel: 'Терміново',
  urgentHint: 'Якщо є небезпека, скористайтеся кнопкою «Аварія» – не повідомляйте тут.', photos: 'Фото (макс. 3)',
  addPhoto: 'Додати фото', removePhoto: 'Видалити', sendReport: 'Надіслати заявку', reportSent: 'Дякуємо! Вашу заявку отримано.',
  statusOpen: 'Отримано', statusInProgress: 'У роботі', statusDone: 'Виконано', scheduled: 'Термін', expectedDone: 'Очікуване завершення',
  history: 'Історія', noReports: 'Ви ще нічого не повідомляли.', noWorks: 'Зараз у будинку немає робіт.',
  photoFailed: 'Не вдалося завантажити фото.', noteFromManagement: 'Повідомлення від керуючої компанії',
}

export const ticketsFa: T = {
  reportIssue: 'گزارش خرابی', myReports: 'گزارش‌های من', works: 'کارها در ساختمان', category: 'چه چیزی خراب است؟',
  catWater: 'آب', catElectricity: 'برق', catDoorLock: 'در / قفل', catElevator: 'آسانسور', catHeating: 'گرمایش',
  catCleaning: 'نظافت', catOther: 'سایر', where: 'کجا؟', myFlat: 'در آپارتمان من', commonArea: 'فضای مشترک (مثلاً زیرزمین، راه‌پله)',
  locationPlaceholder: 'مثلاً زیرزمین، طبقهٔ دوم', describe: 'توضیحات', urgentLabel: 'فوری',
  urgentHint: 'در صورت خطر از دکمهٔ اضطراری استفاده کنید – اینجا گزارش ندهید.', photos: 'عکس‌ها (حداکثر ۳)',
  addPhoto: 'افزودن عکس', removePhoto: 'حذف', sendReport: 'ارسال گزارش', reportSent: 'متشکریم! گزارش شما دریافت شد.',
  statusOpen: 'دریافت شد', statusInProgress: 'در حال انجام', statusDone: 'انجام شد', scheduled: 'زمان مراجعه', expectedDone: 'پایان احتمالی',
  history: 'سابقه', noReports: 'هنوز چیزی گزارش نداده‌اید.', noWorks: 'فعلاً کاری در ساختمان در جریان نیست.',
  photoFailed: 'یک عکس بارگذاری نشد.', noteFromManagement: 'پیام مدیریت',
}
