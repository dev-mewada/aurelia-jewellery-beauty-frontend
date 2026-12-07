export const VOICE_LANGUAGES = [
  {
    code: 'en',
    label: 'English',
    shortLabel: 'EN',
    speechLocale: 'en-IN',
    ttsLocale: 'en-IN',
    placeholder: 'Ask about earrings under 5000, skincare, or orders...',
  },
  {
    code: 'hi',
    label: 'Hindi',
    shortLabel: 'हिन्दी',
    speechLocale: 'hi-IN',
    ttsLocale: 'hi-IN',
    placeholder: 'बाली, नेकलेस, स्किनकेयर या ऑर्डर के बारे में पूछें...',
  },
  {
    code: 'hinglish',
    label: 'Hinglish',
    shortLabel: 'Hinglish',
    // No distinct OS BCP-47 Hinglish locale exists; use en-IN speech capture with multilingual normalization
    speechLocale: 'en-IN',
    ttsLocale: 'en-IN',
    placeholder: 'Jaise: "5000 ke neeche rings dikhao" ya "bag dikhao"...',
  },
];

export function getVoiceLanguageMeta(code) {
  return VOICE_LANGUAGES.find((item) => item.code === code) || VOICE_LANGUAGES[0];
}

export function getVoiceQuickPrompts(code) {
  if (code === 'hi') {
    return [
      'सोने की बाली दिखाओ',
      '2000 से कम स्किनकेयर दिखाओ',
      'मेरा शॉपिंग बैग दिखाओ',
      'रिटर्न पॉलिसी बताओ',
    ];
  }
  if (code === 'hinglish') {
    return [
      '5000 ke neeche earrings dikhao',
      'Skincare products dikhao',
      'Mera bag dikhao',
      'Mera order status kya hai',
    ];
  }
  return [
    'Show gold earrings',
    'Find skincare under 2500',
    'Show my cart summary',
    'Explain return policy',
  ];
}

export function getGreetingMessage(code) {
  if (code === 'hi') {
    return 'नमस्ते, AURELIA & CO. वॉइस कॉन्सीर्ज में आपका स्वागत है। गहने, स्किनकेयर या अपने ऑर्डर के बारे में बोलें या टाइप करें।';
  }
  if (code === 'hinglish') {
    return 'Namaste! Main hoon AURELIA & CO. Voice Concierge. Jewellery, skincare ya apne orders ke baare mein bolein ya type karein.';
  }
  return 'Welcome to AURELIA & CO. Voice Concierge. Speak or type to explore fine jewellery, skincare rituals, stock, or your bag.';
}

export function formatMicError(errorCode, code = 'en') {
  if (errorCode === 'not-allowed' || errorCode === 'service-not-allowed') {
    if (code === 'hi') return 'माइक्रोफोन की अनुमति अस्वीकार की गई। कृपया नीचे टेक्स्ट इनपुट का उपयोग करें।';
    if (code === 'hinglish') return 'Microphone permission deny ho gayi hai. Please neeche text input se chat karein.';
    return 'Microphone permission was denied. You can continue using text input below.';
  }
  if (errorCode === 'no-speech') {
    if (code === 'hi') return 'कोई आवाज़ सुनाई नहीं दी। कृपया फिर प्रयास करें या टाइप करें।';
    if (code === 'hinglish') return 'Koi voice sunai nahi di. Phir se mic dabakar bolein ya type karein.';
    return 'No speech was detected. Tap the microphone again or type your request.';
  }
  if (code === 'unsupported') {
    if (code === 'hi') return 'इस ब्राउज़र में वॉइस रिकग्निशन उपलब्ध नहीं है। टेक्स्ट चैट का उपयोग करें।';
    if (code === 'hinglish') return 'Is browser mein speech recognition support nahi hai. Text fallback use karein.';
    return 'Browser speech recognition is unavailable here. Text chat fallback is ready.';
  }
  if (code === 'hi') return 'आवाज़ सुनने में समस्या आई। कृपया टाइप करें या दोबारा कोशिश करें।';
  if (code === 'hinglish') return 'Voice capture mein error aaya. Please dobara try karein ya type karein.';
  return 'Could not capture speech right now. Please try again or use text input.';
}
