export type ConsentLocale = 'en' | 'id' | 'ja' | 'ko' | 'zh' | 'ar';

export interface ConsentCopy {
  title: string;
  text: string;
  keep: string;
  turnOff: string;
  manage: string;
}

/** Shown from the footer button. It must describe everything that is collected. */
export const consentCopy: Record<ConsentLocale, ConsentCopy> = {
  en: {
    title: 'How we check visits',
    text: 'To spot bots and scams, we record visits, opened cards and WhatsApp clicks: the page, button, chosen item, device type, traffic source, approximate location such as city, an automated-browser check and a browser fingerprint that changes every month, with a random ID kept in this browser for 30 days. The data is stored by PostHog, which never receives your WhatsApp messages or phone number. The Ref code in your WhatsApp message lets us match the chat you send us to this record.',
    keep: 'Keep on',
    turnOff: 'Turn off',
    manage: 'Visit tracking',
  },
  id: {
    title: 'Cara kami memeriksa kunjungan',
    text: 'Untuk mengenali bot dan penipuan, kami mencatat kunjungan, kartu yang dibuka, dan klik WhatsApp: halaman, tombol, item yang dipilih, jenis perangkat, sumber kunjungan, perkiraan lokasi seperti kota, pemeriksaan browser otomatis, dan sidik jari browser yang berganti setiap bulan, dengan ID acak yang disimpan di browser ini selama 30 hari. Data disimpan oleh PostHog, yang tidak pernah menerima pesan WhatsApp atau nomor telepon Anda. Kode Ref di pesan WhatsApp Anda membantu kami mencocokkan chat yang Anda kirim dengan catatan ini.',
    keep: 'Tetap aktif',
    turnOff: 'Matikan',
    manage: 'Pelacakan kunjungan',
  },
  ja: {
    title: 'アクセスの確認について',
    text: 'ボットや詐欺を見つけるため、訪問、カードの閲覧操作、WhatsAppのクリックを記録しています。記録するのは、ページ、ボタン、選択した項目、端末の種類、流入元、おおよその位置情報（都市など）、自動操作ブラウザの判定結果、毎月変わるブラウザのフィンガープリントと、このブラウザに30日間保存されるランダムなIDです。データはPostHogに保存されますが、WhatsAppのメッセージや電話番号がPostHogに送られることはありません。WhatsAppメッセージ内のRefコードにより、お送りいただいたチャットとこの記録を照合できます。',
    keep: '有効のままにする',
    turnOff: '無効にする',
    manage: 'アクセス計測について',
  },
  ko: {
    title: '방문 확인 안내',
    text: '봇과 사기를 찾기 위해 방문, 카드 클릭, WhatsApp 클릭을 기록합니다. 페이지, 버튼, 선택한 항목, 기기 종류, 유입 경로, 대략적인 위치(도시 등), 자동화 브라우저 확인 결과, 매월 바뀌는 브라우저 지문을 이 브라우저에 30일간 보관되는 임의 ID와 함께 기록합니다. 데이터는 PostHog에 저장되며, WhatsApp 메시지나 전화번호는 PostHog에 전송되지 않습니다. WhatsApp 메시지의 Ref 코드로 보내신 채팅을 이 기록과 연결할 수 있습니다.',
    keep: '계속 사용',
    turnOff: '끄기',
    manage: '방문 추적 안내',
  },
  zh: {
    title: '我们如何检查访问',
    text: '为识别机器人和诈骗，我们会记录访问、卡片点击和WhatsApp点击：页面、按钮、所选项目、设备类型、访问来源、大致位置（如城市）、自动化浏览器检测结果以及每月更换的浏览器指纹，并在此浏览器中保存一个随机ID，为期30天。数据由PostHog存储，但PostHog不会收到您的WhatsApp消息或电话号码。WhatsApp消息中的Ref代码可让我们将您发来的聊天与此记录对应。',
    keep: '保持开启',
    turnOff: '关闭',
    manage: '访问跟踪',
  },
  ar: {
    title: 'كيف نتحقق من الزيارات',
    text: 'لاكتشاف الروبوتات والاحتيال، نسجّل الزيارات والبطاقات المفتوحة ونقرات واتساب: الصفحة والزر والعنصر المختار ونوع الجهاز ومصدر الزيارة والموقع التقريبي مثل المدينة ونتيجة فحص المتصفحات الآلية وبصمة للمتصفح تتغيّر كل شهر، مع معرّف عشوائي يُحفظ في هذا المتصفح لمدة 30 يومًا. تُخزَّن البيانات لدى PostHog، ولا تصله أبدًا رسائلك في واتساب أو رقم هاتفك. يتيح لنا رمز Ref في رسالتك على واتساب ربط المحادثة التي ترسلها إلينا بهذا السجل.',
    keep: 'إبقاء التتبّع',
    turnOff: 'إيقاف التتبّع',
    manage: 'تتبّع الزيارات',
  },
};
