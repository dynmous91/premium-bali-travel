export type ConsentLocale = 'en' | 'id' | 'ja' | 'ko' | 'zh' | 'ar';

export interface ConsentCopy {
  title: string;
  text: string;
  signals: string;
  allow: string;
  decline: string;
  manage: string;
}

export const consentCopy: Record<ConsentLocale, ConsentCopy> = {
  en: {
    title: 'May we count WhatsApp clicks?',
    text: 'If you allow it, we record the page, button, device type, traffic source and approximate location, such as city, with a random ID kept in this browser for 30 days. The data is stored by PostHog. We never see your messages or phone number.',
    signals: 'Also check for automated clicks and similar browsers',
    allow: 'Allow',
    decline: 'No thanks',
    manage: 'Click tracking choices',
  },
  id: {
    title: 'Bolehkah kami menghitung klik WhatsApp?',
    text: 'Jika Anda izinkan, kami mencatat halaman, tombol, jenis perangkat, sumber kunjungan, dan perkiraan lokasi seperti kota, dengan ID acak yang disimpan di browser ini selama 30 hari. Data disimpan oleh PostHog. Kami tidak pernah melihat pesan atau nomor telepon Anda.',
    signals: 'Periksa juga klik otomatis dan browser yang mirip',
    allow: 'Izinkan',
    decline: 'Tidak, terima kasih',
    manage: 'Pilihan pelacakan klik',
  },
  ja: {
    title: 'WhatsAppのクリック数を計測してもよろしいですか？',
    text: '許可いただいた場合、ページ、ボタン、端末の種類、流入元、おおよその位置情報（都市など）を、このブラウザに30日間保存されるランダムなIDとともに記録します。データはPostHogに保存されます。メッセージや電話番号を見ることはありません。',
    signals: '自動クリックと類似ブラウザの確認も許可する',
    allow: '許可する',
    decline: '許可しない',
    manage: 'クリック計測の設定',
  },
  ko: {
    title: 'WhatsApp 클릭 수를 집계해도 될까요?',
    text: '허용하시면 페이지, 버튼, 기기 종류, 유입 경로, 대략적인 위치(도시 등)를 이 브라우저에 30일간 보관되는 임의 ID와 함께 기록합니다. 데이터는 PostHog에 저장됩니다. 메시지나 전화번호는 절대 보지 않습니다.',
    signals: '자동 클릭 및 유사 브라우저 확인도 허용',
    allow: '허용',
    decline: '허용 안 함',
    manage: '클릭 집계 설정',
  },
  zh: {
    title: '可以统计WhatsApp点击次数吗？',
    text: '如果您允许，我们会记录页面、按钮、设备类型、访问来源和大致位置（如城市），并在此浏览器中保存一个随机ID，为期30天。数据由PostHog存储。我们不会看到您的消息或电话号码。',
    signals: '同时检查自动点击和相似浏览器',
    allow: '允许',
    decline: '不允许',
    manage: '点击统计设置',
  },
  ar: {
    title: 'هل تسمح لنا باحتساب نقرات واتساب؟',
    text: 'إذا سمحت بذلك، نسجّل الصفحة والزر ونوع الجهاز ومصدر الزيارة والموقع التقريبي مثل المدينة، مع معرّف عشوائي يُحفظ في هذا المتصفح لمدة 30 يومًا. تُخزَّن البيانات لدى PostHog. لا نطّلع أبدًا على رسائلك أو رقم هاتفك.',
    signals: 'التحقق أيضًا من النقرات الآلية والمتصفحات المتشابهة',
    allow: 'أسمح',
    decline: 'لا، شكرًا',
    manage: 'خيارات تتبّع النقرات',
  },
};
