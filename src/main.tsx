import React, { ChangeEvent, FormEvent, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';

type Language = 'en' | 'mr';
type Step = 'category' | 'details' | 'confirmation';

type Category = {
  id: string;
  icon: string;
  en: string;
  mr: string;
  noteEn: string;
  noteMr: string;
};

type Submission = {
  id: string;
  category: string;
  description: string;
  location: string;
  photoName: string;
  photoDataUrl: string;
  createdAt: string;
  language: Language;
};

declare global {
  interface Window {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  }
}

type SpeechRecognitionConstructor = new () => SpeechRecognition;

type SpeechRecognition = {
  lang: string;
  interimResults: boolean;
  start: () => void;
  stop: () => void;
  onresult: ((event: SpeechRecognitionEvent) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
};

type SpeechRecognitionEvent = {
  results: {
    [index: number]: {
      [index: number]: {
        transcript: string;
      };
    };
  };
};

const categories: Category[] = [
  {
    id: 'water',
    icon: 'WA',
    en: 'Water supply',
    mr: 'पाणीपुरवठा',
    noteEn: 'Leakage, low pressure, or no supply',
    noteMr: 'गळती, कमी दाब किंवा पाणी नाही',
  },
  {
    id: 'road',
    icon: 'RD',
    en: 'Road damage',
    mr: 'रस्त्याची हानी',
    noteEn: 'Potholes, broken footpaths, unsafe turns',
    noteMr: 'खड्डे, तुटलेले पदपथ, धोकादायक वळणे',
  },
  {
    id: 'waste',
    icon: 'WS',
    en: 'Waste collection',
    mr: 'कचरा संकलन',
    noteEn: 'Missed pickup, overflowing bins, dumping',
    noteMr: 'संकलन चुकले, भरलेली कुंडी, कचरा टाकणे',
  },
  {
    id: 'light',
    icon: 'LT',
    en: 'Street light',
    mr: 'रस्त्यावरील दिवा',
    noteEn: 'Not working, exposed wiring, dark stretch',
    noteMr: 'दिवा बंद, उघडी वायर, अंधारा भाग',
  },
];

const copy = {
  en: {
    appName: 'Seva Setu',
    eyebrow: 'Civic issue report',
    lang: 'मराठी',
    step: 'Step',
    of: 'of',
    categoryTitle: 'What needs attention?',
    categoryHelp: 'Pick the closest category. You can add details next.',
    continue: 'Continue',
    detailsTitle: 'Describe the issue',
    detailsHelp: 'A short, specific report helps the field team act faster.',
    selected: 'Selected',
    description: 'Issue details',
    descriptionPlaceholder: 'Example: Large pothole near the bus stop, difficult to see after rain.',
    location: 'Location or landmark',
    locationPlaceholder: 'Street, ward, or nearby landmark',
    photo: 'Photo',
    photoHint: 'Optional, kept on this device for the demo',
    voice: 'Use voice',
    listening: 'Listening...',
    voiceUnsupported: 'Voice input is not supported in this browser.',
    submit: 'Submit report',
    back: 'Back',
    confirmationTitle: 'Report received',
    confirmationHelp: 'Keep this reference ID. Your report is saved on this device and will be available offline.',
    reference: 'Reference ID',
    newReport: 'Create another report',
    saved: 'Saved locally',
    required: 'Please choose a category and describe the issue.',
    recent: 'Recent local reports',
    noReports: 'No reports saved yet.',
  },
  mr: {
    appName: 'सेवा सेतू',
    eyebrow: 'नागरी तक्रार नोंदणी',
    lang: 'English',
    step: 'टप्पा',
    of: 'पैकी',
    categoryTitle: 'कशाकडे लक्ष द्यायचे आहे?',
    categoryHelp: 'योग्य विभाग निवडा. पुढच्या टप्प्यात तपशील देता येतील.',
    continue: 'पुढे',
    detailsTitle: 'समस्या सांगा',
    detailsHelp: 'थोडक्यात आणि नेमकी माहिती दिल्यास पथक जलद कारवाई करू शकते.',
    selected: 'निवडलेले',
    description: 'समस्येचा तपशील',
    descriptionPlaceholder: 'उदा. बस थांब्याजवळ मोठा खड्डा आहे, पावसानंतर दिसत नाही.',
    location: 'ठिकाण किंवा खूण',
    locationPlaceholder: 'रस्ता, प्रभाग किंवा जवळची खूण',
    photo: 'फोटो',
    photoHint: 'पर्यायी, या डेमोसाठी याच डिव्हाइसवर ठेवला जातो',
    voice: 'आवाज वापरा',
    listening: 'ऐकत आहे...',
    voiceUnsupported: 'या ब्राउझरमध्ये आवाज इनपुट उपलब्ध नाही.',
    submit: 'तक्रार पाठवा',
    back: 'मागे',
    confirmationTitle: 'तक्रार मिळाली',
    confirmationHelp: 'हा संदर्भ क्रमांक जतन करा. तक्रार या डिव्हाइसवर सेव्ह झाली आहे आणि ऑफलाइनही दिसेल.',
    reference: 'संदर्भ क्रमांक',
    newReport: 'नवीन तक्रार',
    saved: 'स्थानिक सेव्ह',
    required: 'कृपया विभाग निवडा आणि समस्या लिहा.',
    recent: 'अलीकडील स्थानिक तक्रारी',
    noReports: 'अजून कोणतीही तक्रार सेव्ह नाही.',
  },
};

function readSubmissions(): Submission[] {
  try {
    return JSON.parse(localStorage.getItem('seva-setu-submissions') ?? '[]');
  } catch {
    return [];
  }
}

function App() {
  const [language, setLanguage] = useState<Language>('en');
  const [step, setStep] = useState<Step>('category');
  const [categoryId, setCategoryId] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [photoName, setPhotoName] = useState('');
  const [photoDataUrl, setPhotoDataUrl] = useState('');
  const [submissions, setSubmissions] = useState<Submission[]>(readSubmissions);
  const [currentSubmission, setCurrentSubmission] = useState<Submission | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [error, setError] = useState('');
  const recognitionRef = useRef<SpeechRecognition | null>(null);

  const t = copy[language];
  const selectedCategory = categories.find((category) => category.id === categoryId);
  const stepNumber = step === 'category' ? 1 : step === 'details' ? 2 : 3;

  const canContinue = useMemo(() => Boolean(categoryId), [categoryId]);
  const canSubmit = useMemo(
    () => Boolean(categoryId && description.trim().length > 8),
    [categoryId, description],
  );

  function switchLanguage() {
    setLanguage((current) => (current === 'en' ? 'mr' : 'en'));
  }

  function saveSubmission(submission: Submission) {
    const next = [submission, ...submissions].slice(0, 8);
    localStorage.setItem('seva-setu-submissions', JSON.stringify(next));
    setSubmissions(next);
  }

  function handlePhoto(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    setPhotoName(file.name);
    const reader = new FileReader();
    reader.onload = () => setPhotoDataUrl(String(reader.result));
    reader.readAsDataURL(file);
  }

  function startVoiceInput() {
    const Recognition = window.SpeechRecognition ?? window.webkitSpeechRecognition;
    if (!Recognition) {
      setError(t.voiceUnsupported);
      return;
    }

    const recognition = new Recognition();
    recognition.lang = language === 'mr' ? 'mr-IN' : 'en-IN';
    recognition.interimResults = false;
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setDescription((current) => `${current}${current ? ' ' : ''}${transcript}`.trim());
    };
    recognition.onend = () => setIsListening(false);
    recognition.onerror = () => setIsListening(false);
    recognitionRef.current = recognition;
    setIsListening(true);
    recognition.start();
  }

  function stopVoiceInput() {
    recognitionRef.current?.stop();
    setIsListening(false);
  }

  function submitReport(event: FormEvent) {
    event.preventDefault();
    if (!canSubmit) {
      setError(t.required);
      return;
    }

    const submission: Submission = {
      id: `SS-${new Date().getFullYear()}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`,
      category: categoryId,
      description: description.trim(),
      location: location.trim(),
      photoName,
      photoDataUrl,
      createdAt: new Date().toISOString(),
      language,
    };

    saveSubmission(submission);
    setCurrentSubmission(submission);
    setError('');
    setStep('confirmation');
  }

  function resetReport() {
    setCategoryId('');
    setDescription('');
    setLocation('');
    setPhotoName('');
    setPhotoDataUrl('');
    setCurrentSubmission(null);
    setError('');
    setStep('category');
  }

  return (
    <main className="app-shell">
      <section className="phone-frame" aria-label={t.appName}>
        <header className="topbar">
          <div>
            <p className="eyebrow">{t.eyebrow}</p>
            <h1>{t.appName}</h1>
          </div>
          <button className="language-button" type="button" onClick={switchLanguage}>
            {t.lang}
          </button>
        </header>

        <div className="progress" aria-label={`${t.step} ${stepNumber} ${t.of} 3`}>
          {[1, 2, 3].map((item) => (
            <span className={item <= stepNumber ? 'active' : ''} key={item} />
          ))}
          <small>
            {t.step} {stepNumber} {t.of} 3
          </small>
        </div>

        {step === 'category' && (
          <section className="screen">
            <h2>{t.categoryTitle}</h2>
            <p className="help">{t.categoryHelp}</p>

            <div className="category-grid">
              {categories.map((category) => (
                <button
                  className={`category-card ${categoryId === category.id ? 'selected' : ''}`}
                  key={category.id}
                  type="button"
                  onClick={() => {
                    setCategoryId(category.id);
                    setError('');
                  }}
                >
                  <span className="category-icon" aria-hidden="true">
                    {category.icon}
                  </span>
                  <strong>{language === 'en' ? category.en : category.mr}</strong>
                  <small>{language === 'en' ? category.noteEn : category.noteMr}</small>
                </button>
              ))}
            </div>

            <button
              className="primary-action"
              type="button"
              disabled={!canContinue}
              onClick={() => setStep('details')}
            >
              {t.continue}
            </button>
          </section>
        )}

        {step === 'details' && (
          <form className="screen details-form" onSubmit={submitReport}>
            <h2>{t.detailsTitle}</h2>
            <p className="help">{t.detailsHelp}</p>

            <div className="selected-strip">
              <span>{t.selected}</span>
              <strong>{selectedCategory ? (language === 'en' ? selectedCategory.en : selectedCategory.mr) : ''}</strong>
            </div>

            <label>
              <span>{t.description}</span>
              <textarea
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder={t.descriptionPlaceholder}
                rows={5}
              />
            </label>

            <button
              className={`voice-button ${isListening ? 'listening' : ''}`}
              type="button"
              onClick={isListening ? stopVoiceInput : startVoiceInput}
            >
              <span aria-hidden="true" />
              {isListening ? t.listening : t.voice}
            </button>

            <label>
              <span>{t.location}</span>
              <input
                value={location}
                onChange={(event) => setLocation(event.target.value)}
                placeholder={t.locationPlaceholder}
              />
            </label>

            <label className="photo-field">
              <span>{t.photo}</span>
              <input accept="image/*" capture="environment" type="file" onChange={handlePhoto} />
              <small>{photoName || t.photoHint}</small>
            </label>

            {photoDataUrl && <img className="photo-preview" src={photoDataUrl} alt={photoName} />}
            {error && <p className="error" role="alert">{error}</p>}

            <div className="action-row">
              <button className="secondary-action" type="button" onClick={() => setStep('category')}>
                {t.back}
              </button>
              <button className="primary-action" type="submit" disabled={!canSubmit}>
                {t.submit}
              </button>
            </div>
          </form>
        )}

        {step === 'confirmation' && currentSubmission && (
          <section className="screen confirmation-screen">
            <div className="success-mark" aria-hidden="true">
              <span />
            </div>
            <p className="saved-chip">{t.saved}</p>
            <h2>{t.confirmationTitle}</h2>
            <p className="help">{t.confirmationHelp}</p>
            <div className="reference-box">
              <span>{t.reference}</span>
              <strong>{currentSubmission.id}</strong>
            </div>
            <button className="primary-action" type="button" onClick={resetReport}>
              {t.newReport}
            </button>
          </section>
        )}

        <aside className="recent-list" aria-label={t.recent}>
          <h2>{t.recent}</h2>
          {submissions.length === 0 ? (
            <p>{t.noReports}</p>
          ) : (
            submissions.slice(0, 3).map((submission) => {
              const category = categories.find((item) => item.id === submission.category);
              return (
                <article key={submission.id}>
                  <strong>{submission.id}</strong>
                  <span>{category ? (language === 'en' ? category.en : category.mr) : submission.category}</span>
                </article>
              );
            })
          )}
        </aside>
      </section>
    </main>
  );
}

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js');
  });
}

