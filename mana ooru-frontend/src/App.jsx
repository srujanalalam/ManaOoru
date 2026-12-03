
import { useEffect, useRef, useState } from "react";

const API = import.meta.env.VITE_API_URL || "http://127.0.0.1:5000/api";

const categories = [
  { name: "Roads", icon: "🛣️" },
  { name: "Garbage", icon: "♻️" },
  { name: "Water", icon: "💧" },
  { name: "Streetlights", icon: "💡" },
  { name: "Drainage", icon: "🚰" },
  { name: "Other", icon: "📢" }
];

const translations = {
  en: {
    choose: "Which language are you comfortable with?",
    chooseSub: "Choose your preferred language to continue.",
    home: "Home", dashboard: "Dashboard", complaints: "Complaints",
    admin: "Admin", login: "Login", signup: "Sign up", logout: "Logout",
    welcome: "Welcome", hello: "Hello", loading: "Loading your information...",
    loginSignup: "Login / Signup", report: "Report an Issue",
    explore: "Explore Dashboard", heroTag: "YOUR COMMUNITY, YOUR VOICE",
    heroTitle: "Together, let's build a Better Ooru.",
    heroText: "Every neighbourhood deserves to be heard. Report local problems using your voice or text and track their progress with ManaOoru.",
    how: "HOW IT WORKS", howTitle: "Making change starts with one voice.",
    howSub: "Three simple steps to improve your neighbourhood.",
    speak: "Speak or Type", speakText: "Describe your community problem in your preferred language.",
    submitStep: "Submit Complaint", submitStepText: "Choose the category and provide the issue location.",
    track: "Track Progress", trackText: "Follow your complaint until it gets resolved.",
    issues: "COMMUNITY ISSUES", attention: "What needs attention?",
    roads: "Roads", garbage: "Garbage", water: "Water",
    streetlights: "Streetlights", drainage: "Drainage", other: "Other",
    cta: "Your Ooru. Your Responsibility. Your Voice.",
    start: "Start making a difference today.",
    submitComplaint: "Submit a Complaint", welcomeBack: "Welcome Back!",
    loginAccess: "Login to access your account.",
    email: "Email Address", password: "Password",
    enterEmail: "Enter your email", enterPassword: "Enter your password",
    loggingIn: "Logging in...", noAccount: "Don't have an account?",
    createAccount: "Create Account", join: "JOIN MANAOORU",
    becomePart: "Become a part of your community.",
    fullName: "Full Name", enterName: "Enter your name",
    confirmPassword: "Confirm Password", minPassword: "Minimum 8 characters",
    creating: "Creating Account...", already: "Already registered?",
    dashboardTag: "YOUR DASHBOARD", overview: "Here's an overview of your complaints.",
    total: "Total Complaints", pending: "Pending",
    progress: "In Progress", resolved: "Resolved",
    recent: "Recent Complaints", viewAll: "View All",
    reportIssue: "Report Issue", history: "REPORT HISTORY",
    myComplaints: "My Complaints", historyText: "Track the progress of your submitted issues.",
    refreshing: "Refreshing...", refresh: "Refresh",
    all: "All", noComplaints: "No complaints yet",
    noComplaintsText: "Submitted complaints will appear here.",
    makeVoice: "MAKE YOUR VOICE HEARD",
    reportTitle: "Report a Community Issue",
    reportText: "Describe your problem in your preferred language. ManaOoru will translate and use AI to suggest a category.",
    complaintLanguage: "Complaint Language",
    voice: "Voice Complaint", listening: "Listening...",
    voiceText: "Speak naturally to describe your issue.",
    stop: "Stop", startSpeaking: "Start Speaking",
    describe: "Describe your complaint",
    typeSpeak: "Type or speak your complaint...",
    analyze: "Analyze Complaint with AI",
    analyzing: "Translating and analyzing...",
    englishAI: "English text sent to AI",
    result: "AI Classification Result",
    predicted: "Predicted Category", confidence: "Confidence",
    uncertain: "The AI is not fully confident. Please check and confirm the category below.",
    verify: "The AI has suggested a category. Please verify it.",
    confirmCategory: "Confirm Complaint Category",
    location: "Issue Location", enterLocation: "Enter area, street or landmark",
    submitting: "Submitting Complaint...",
    noManage: "No complaints to manage.",
    adminTitle: "Admin Dashboard", adminText: "Manage community complaints.",
    manage: "Manage Complaints", reportedBy: "Reported by:",
    footer: "Your Voice. Your Community. Your Solution.",
    footerText: "Community Support Platform",
    passwordLength: "Password must contain at least 8 characters.",
    passwordMatch: "Passwords do not match.",
    loginSuccess: "Login successful!",
    registerSuccess: "Registration successful! Please login.",
    logoutSuccess: "Logged out successfully!",
    loginFirst: "Please log in before using AI complaint classification.",
    submitLogin: "Please log in before submitting a complaint.",
    shortComplaint: "Please enter a complaint with at least 5 characters.",
    enterComplaint: "Please enter your complaint.",
    enterIssueLocation: "Please enter the issue location.",
    analyzeFirst: "Please analyze the complaint with AI before submitting.",
    languageDetected: "Detected language",
    changeIfWrong: "If this is incorrect, choose the correct language below.",
    adminRequired: "Admin access required.",
    english: "English", telugu: "Telugu", hindi: "Hindi"
  },

  te: {
    choose: "మీకు ఏ భాషలో సౌకర్యంగా ఉంటుంది?",
    chooseSub: "కొనసాగించడానికి మీకు నచ్చిన భాషను ఎంచుకోండి.",
    home: "హోమ్", dashboard: "డాష్‌బోర్డ్", complaints: "ఫిర్యాదులు",
    admin: "అడ్మిన్", login: "లాగిన్", signup: "నమోదు", logout: "లాగ్అవుట్",
    welcome: "స్వాగతం", hello: "నమస్కారం", loading: "మీ వివరాలు లోడ్ అవుతున్నాయి...",
    loginSignup: "లాగిన్ / నమోదు", report: "సమస్యను నివేదించండి",
    explore: "డాష్‌బోర్డ్ చూడండి", heroTag: "మీ ప్రాంతం, మీ గొంతు",
    heroTitle: "మనమందరం కలిసి మంచి ఊరిని నిర్మిద్దాం.",
    heroText: "ప్రతి ప్రాంతంలోని సమస్యలు వినిపించాలి. మీ గొంతు లేదా టెక్స్ట్ ద్వారా సమస్యలను తెలియజేసి వాటి పురోగతిని తెలుసుకోండి.",
    how: "ఇది ఎలా పనిచేస్తుంది", howTitle: "మార్పు ఒక గొంతుతో మొదలవుతుంది.",
    howSub: "మీ ప్రాంతాన్ని మెరుగుపరచడానికి మూడు సులభమైన దశలు.",
    speak: "మాట్లాడండి లేదా టైప్ చేయండి", speakText: "మీకు నచ్చిన భాషలో సమస్యను వివరించండి.",
    submitStep: "ఫిర్యాదు సమర్పించండి", submitStepText: "వర్గాన్ని ఎంచుకుని సమస్య ఉన్న ప్రదేశాన్ని ఇవ్వండి.",
    track: "పురోగతిని తెలుసుకోండి", trackText: "మీ ఫిర్యాదు పరిష్కారమయ్యే వరకు దాని స్థితిని తెలుసుకోండి.",
    issues: "ప్రాంత సమస్యలు", attention: "ఏ సమస్యపై దృష్టి పెట్టాలి?",
    roads: "రోడ్లు", garbage: "చెత్త", water: "నీరు",
    streetlights: "వీధి దీపాలు", drainage: "డ్రైనేజ్", other: "ఇతర",
    cta: "మీ ఊరు. మీ బాధ్యత. మీ గొంతు.",
    start: "ఈరోజే మార్పు తీసుకురావడం ప్రారంభించండి.",
    submitComplaint: "ఫిర్యాదును సమర్పించండి", welcomeBack: "తిరిగి స్వాగతం!",
    loginAccess: "మీ ఖాతాలోకి లాగిన్ అవ్వండి.",
    email: "ఈమెయిల్ చిరునామా", password: "పాస్‌వర్డ్",
    enterEmail: "మీ ఈమెయిల్ నమోదు చేయండి", enterPassword: "పాస్‌వర్డ్ నమోదు చేయండి",
    loggingIn: "లాగిన్ అవుతోంది...", noAccount: "ఖాతా లేదా?",
    createAccount: "ఖాతాను సృష్టించండి", join: "మనఊరులో చేరండి",
    becomePart: "మీ సమాజంలో భాగం అవ్వండి.",
    fullName: "పూర్తి పేరు", enterName: "మీ పేరు నమోదు చేయండి",
    confirmPassword: "పాస్‌వర్డ్ నిర్ధారించండి", minPassword: "కనీసం 8 అక్షరాలు",
    creating: "ఖాతా సృష్టిస్తోంది...", already: "ఇప్పటికే ఖాతా ఉందా?",
    dashboardTag: "మీ డాష్‌బోర్డ్", overview: "మీ ఫిర్యాదుల వివరాలు ఇక్కడ ఉన్నాయి.",
    total: "మొత్తం ఫిర్యాదులు", pending: "పెండింగ్",
    progress: "పని జరుగుతోంది", resolved: "పరిష్కరించబడింది",
    recent: "ఇటీవలి ఫిర్యాదులు", viewAll: "అన్నీ చూడండి",
    reportIssue: "సమస్య నివేదించండి", history: "ఫిర్యాదుల చరిత్ర",
    myComplaints: "నా ఫిర్యాదులు", historyText: "మీ ఫిర్యాదుల పురోగతిని తెలుసుకోండి.",
    refreshing: "రిఫ్రెష్ అవుతోంది...", refresh: "రిఫ్రెష్",
    all: "అన్నీ", noComplaints: "ఇంకా ఫిర్యాదులు లేవు",
    noComplaintsText: "మీరు సమర్పించిన ఫిర్యాదులు ఇక్కడ కనిపిస్తాయి.",
    makeVoice: "మీ గొంతును వినిపించండి",
    reportTitle: "ప్రాంత సమస్యను నివేదించండి",
    reportText: "మీకు నచ్చిన భాషలో సమస్యను వివరించండి. ManaOoru అనువదించి AI ద్వారా వర్గాన్ని సూచిస్తుంది.",
    complaintLanguage: "ఫిర్యాదు భాష",
    voice: "వాయిస్ ఫిర్యాదు", listening: "వింటోంది...",
    voiceText: "మీ సమస్యను సహజంగా మాట్లాడి వివరించండి.",
    stop: "ఆపండి", startSpeaking: "మాట్లాడటం ప్రారంభించండి",
    describe: "మీ ఫిర్యాదును వివరించండి",
    typeSpeak: "ఫిర్యాదును టైప్ చేయండి లేదా మాట్లాడండి...",
    analyze: "AI తో ఫిర్యాదును విశ్లేషించండి",
    analyzing: "అనువదించి విశ్లేషిస్తోంది...",
    englishAI: "AI కి పంపిన ఆంగ్ల అనువాదం",
    result: "AI విశ్లేషణ ఫలితం",
    predicted: "సూచించిన వర్గం", confidence: "నమ్మక స్థాయి",
    uncertain: "AI కి పూర్తి నమ్మకం లేదు. దయచేసి క్రింది వర్గాన్ని తనిఖీ చేయండి.",
    verify: "AI ఒక వర్గాన్ని సూచించింది. దయచేసి నిర్ధారించండి.",
    confirmCategory: "ఫిర్యాదు వర్గాన్ని నిర్ధారించండి",
    location: "సమస్య ఉన్న ప్రదేశం", enterLocation: "ప్రాంతం, వీధి లేదా గుర్తు నమోదు చేయండి",
    submitting: "ఫిర్యాదు సమర్పిస్తోంది...",
    noManage: "నిర్వహించడానికి ఫిర్యాదులు లేవు.",
    adminTitle: "అడ్మిన్ డాష్‌బోర్డ్", adminText: "ప్రాంత ఫిర్యాదులను నిర్వహించండి.",
    manage: "ఫిర్యాదులను నిర్వహించండి", reportedBy: "నివేదించిన వారు:",
    footer: "మీ గొంతు. మీ సమాజం. మీ పరిష్కారం.",
    footerText: "సమాజ సహాయ వేదిక",
    passwordLength: "పాస్‌వర్డ్‌లో కనీసం 8 అక్షరాలు ఉండాలి.",
    passwordMatch: "పాస్‌వర్డ్‌లు సరిపోలడం లేదు.",
    loginSuccess: "లాగిన్ విజయవంతమైంది!",
    registerSuccess: "నమోదు విజయవంతమైంది! దయచేసి లాగిన్ అవ్వండి.",
    logoutSuccess: "లాగ్అవుట్ విజయవంతమైంది!",
    loginFirst: "AI విశ్లేషణ కోసం ముందుగా లాగిన్ అవ్వండి.",
    submitLogin: "ఫిర్యాదు సమర్పించడానికి ముందుగా లాగిన్ అవ్వండి.",
    shortComplaint: "కనీసం 5 అక్షరాలతో ఫిర్యాదును నమోదు చేయండి.",
    enterComplaint: "దయచేసి ఫిర్యాదును నమోదు చేయండి.",
    enterIssueLocation: "దయచేసి సమస్య ఉన్న ప్రదేశాన్ని నమోదు చేయండి.",
    analyzeFirst: "సమర్పించే ముందు AI తో ఫిర్యాదును విశ్లేషించండి.",
    languageDetected: "గుర్తించిన భాష",
    changeIfWrong: "ఇది తప్పుగా ఉంటే క్రింద సరైన భాషను ఎంచుకోండి.",
    adminRequired: "అడ్మిన్ అనుమతి అవసరం.",
    english: "ఇంగ్లీష్", telugu: "తెలుగు", hindi: "హిందీ"
  },

  hi: {
    choose: "आप किस भाषा में सहज हैं?",
    chooseSub: "आगे बढ़ने के लिए अपनी पसंदीदा भाषा चुनें।",
    home: "होम", dashboard: "डैशबोर्ड", complaints: "शिकायतें",
    admin: "एडमिन", login: "लॉगिन", signup: "साइन अप", logout: "लॉगआउट",
    welcome: "स्वागत है", hello: "नमस्ते", loading: "आपकी जानकारी लोड हो रही है...",
    loginSignup: "लॉगिन / साइन अप", report: "समस्या दर्ज करें",
    explore: "डैशबोर्ड देखें", heroTag: "आपका समुदाय, आपकी आवाज़",
    heroTitle: "आइए मिलकर एक बेहतर गाँव बनाएँ।",
    heroText: "हर मोहल्ले की बात सुनी जानी चाहिए। अपनी आवाज़ या टेक्स्ट से समस्याएँ दर्ज करें और उनकी प्रगति देखें।",
    how: "यह कैसे काम करता है", howTitle: "बदलाव एक आवाज़ से शुरू होता है।",
    howSub: "अपने मोहल्ले को बेहतर बनाने के तीन आसान कदम।",
    speak: "बोलें या टाइप करें", speakText: "अपनी पसंदीदा भाषा में समस्या बताएँ।",
    submitStep: "शिकायत जमा करें", submitStepText: "श्रेणी चुनें और समस्या का स्थान बताएँ।",
    track: "प्रगति देखें", trackText: "समस्या हल होने तक अपनी शिकायत की स्थिति देखें।",
    issues: "समुदाय की समस्याएँ", attention: "किस समस्या पर ध्यान देना है?",
    roads: "सड़कें", garbage: "कचरा", water: "पानी",
    streetlights: "स्ट्रीट लाइट", drainage: "नाली", other: "अन्य",
    cta: "आपका गाँव। आपकी ज़िम्मेदारी। आपकी आवाज़।",
    start: "आज ही बदलाव लाना शुरू करें।",
    submitComplaint: "शिकायत जमा करें", welcomeBack: "वापस स्वागत है!",
    loginAccess: "अपने खाते में लॉगिन करें।",
    email: "ईमेल पता", password: "पासवर्ड",
    enterEmail: "अपना ईमेल दर्ज करें", enterPassword: "अपना पासवर्ड दर्ज करें",
    loggingIn: "लॉगिन हो रहा है...", noAccount: "खाता नहीं है?",
    createAccount: "खाता बनाएँ", join: "मनऊरु से जुड़ें",
    becomePart: "अपने समुदाय का हिस्सा बनें।",
    fullName: "पूरा नाम", enterName: "अपना नाम दर्ज करें",
    confirmPassword: "पासवर्ड की पुष्टि करें", minPassword: "कम से कम 8 अक्षर",
    creating: "खाता बनाया जा रहा है...", already: "पहले से खाता है?",
    dashboardTag: "आपका डैशबोर्ड", overview: "आपकी शिकायतों का विवरण।",
    total: "कुल शिकायतें", pending: "लंबित",
    progress: "काम जारी है", resolved: "हल हो गया",
    recent: "हाल की शिकायतें", viewAll: "सभी देखें",
    reportIssue: "समस्या दर्ज करें", history: "शिकायत इतिहास",
    myComplaints: "मेरी शिकायतें", historyText: "अपनी शिकायतों की प्रगति देखें।",
    refreshing: "रीफ्रेश हो रहा है...", refresh: "रीफ्रेश",
    all: "सभी", noComplaints: "अभी कोई शिकायत नहीं",
    noComplaintsText: "आपकी जमा की गई शिकायतें यहाँ दिखाई देंगी।",
    makeVoice: "अपनी आवाज़ उठाएँ",
    reportTitle: "समुदाय की समस्या दर्ज करें",
    reportText: "अपनी पसंदीदा भाषा में समस्या बताएँ। ManaOoru अनुवाद करके AI से श्रेणी सुझाएगा।",
    complaintLanguage: "शिकायत की भाषा",
    voice: "आवाज़ से शिकायत", listening: "सुन रहा है...",
    voiceText: "अपनी समस्या स्वाभाविक रूप से बोलें।",
    stop: "रोकें", startSpeaking: "बोलना शुरू करें",
    describe: "अपनी शिकायत बताएँ",
    typeSpeak: "शिकायत टाइप करें या बोलें...",
    analyze: "AI से शिकायत का विश्लेषण करें",
    analyzing: "अनुवाद और विश्लेषण हो रहा है...",
    englishAI: "AI को भेजा गया अंग्रेज़ी टेक्स्ट",
    result: "AI विश्लेषण परिणाम",
    predicted: "अनुमानित श्रेणी", confidence: "विश्वास स्तर",
    uncertain: "AI पूरी तरह निश्चित नहीं है। कृपया नीचे श्रेणी जाँचें।",
    verify: "AI ने एक श्रेणी सुझाई है। कृपया पुष्टि करें।",
    confirmCategory: "शिकायत की श्रेणी की पुष्टि करें",
    location: "समस्या का स्थान", enterLocation: "इलाका, सड़क या पहचान दर्ज करें",
    submitting: "शिकायत जमा हो रही है...",
    noManage: "प्रबंधित करने के लिए कोई शिकायत नहीं।",
    adminTitle: "एडमिन डैशबोर्ड", adminText: "समुदाय की शिकायतें प्रबंधित करें।",
    manage: "शिकायतें प्रबंधित करें", reportedBy: "दर्ज करने वाले:",
    footer: "आपकी आवाज़। आपका समुदाय। आपका समाधान।",
    footerText: "समुदाय सहायता मंच",
    passwordLength: "पासवर्ड में कम से कम 8 अक्षर होने चाहिए।",
    passwordMatch: "पासवर्ड मेल नहीं खाते।",
    loginSuccess: "लॉगिन सफल!",
    registerSuccess: "पंजीकरण सफल! कृपया लॉगिन करें।",
    logoutSuccess: "लॉगआउट सफल!",
    loginFirst: "AI विश्लेषण के लिए पहले लॉगिन करें।",
    submitLogin: "शिकायत जमा करने के लिए पहले लॉगिन करें।",
    shortComplaint: "कम से कम 5 अक्षरों में शिकायत लिखें।",
    enterComplaint: "कृपया अपनी शिकायत दर्ज करें।",
    enterIssueLocation: "कृपया समस्या का स्थान दर्ज करें।",
    analyzeFirst: "जमा करने से पहले AI से शिकायत का विश्लेषण करें।",
    languageDetected: "पहचानी गई भाषा",
    changeIfWrong: "यदि यह गलत है, तो नीचे सही भाषा चुनें।",
    adminRequired: "एडमिन अनुमति आवश्यक है।",
    english: "अंग्रेज़ी", telugu: "तेलुगु", hindi: "हिंदी"
  }
};

const categoryLabels = {
  en: {
    Roads: "Roads", Garbage: "Garbage", Water: "Water",
    Streetlights: "Streetlights", Drainage: "Drainage", Other: "Other"
  },
  te: {
    Roads: "రోడ్లు", Garbage: "చెత్త", Water: "నీరు",
    Streetlights: "వీధి దీపాలు", Drainage: "డ్రైనేజ్", Other: "ఇతర"
  },
  hi: {
    Roads: "सड़कें", Garbage: "कचरा", Water: "पानी",
    Streetlights: "स्ट्रीट लाइट", Drainage: "नाली", Other: "अन्य"
  }
};

const statusLabels = {
  en: { Pending: "Pending", "In Progress": "In Progress", Resolved: "Resolved" },
  te: { Pending: "పెండింగ్", "In Progress": "పని జరుగుతోంది", Resolved: "పరిష్కరించబడింది" },
  hi: { Pending: "लंबित", "In Progress": "काम जारी है", Resolved: "हल हो गया" }
};


async function apiRequest(endpoint, options = {}, token = null) {
  const headers = { "Content-Type": "application/json", ...options.headers };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response;

  try {
    response = await fetch(`${API}${endpoint}`, {
      ...options,
      headers
    });
  } catch {
    throw new Error("Cannot connect to the backend. Make sure Flask is running.");
  }

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Something went wrong.");
  }

  return data;
}


// ==========================================
// AUTOMATIC LANGUAGE DETECTION + TRANSLATION
// ==========================================

function detectComplaintLanguageFromScript(text) {
  if (/[\u0C00-\u0C7F]/.test(text)) return "te";
  if (/[\u0900-\u097F]/.test(text)) return "hi";
  return null;
}


async function detectAndTranslateToEnglish(
  originalText,
  token,
  languageOverride = null
) {
  const language =
    languageOverride ||
    detectComplaintLanguageFromScript(originalText) ||
    "en";

  const result = await apiRequest("/translate", {
    method: "POST",
    body: JSON.stringify({
      text: originalText,
      language
    })
  }, token);

  return {
    detectedLanguage: result.detected_language,
    englishText: result.english_text
  };
}

// ==========================================
// UI LANGUAGE PICKER
// ==========================================

function LanguagePicker({ language, onChange }) {
  return (
    <select
      aria-label="Choose interface language"
      value={language}
      onChange={event => onChange(event.target.value)}
      style={{
        padding: "9px 12px",
        borderRadius: "9px",
        border: "1px solid #dce8df",
        background: "#fff",
        cursor: "pointer",
        fontSize: "14px"
      }}
    >
      <option value="en">English</option>
      <option value="te">తెలుగు</option>
      <option value="hi">हिन्दी</option>
    </select>
  );
}


function LanguageWelcome({ onChoose }) {
  return (
    <main style={{
      minHeight: "100vh",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "24px",
      background: "linear-gradient(135deg,#f4faf6,#eef4ff)"
    }}>
      <section style={{
        width: "100%",
        maxWidth: "620px",
        padding: "42px 30px",
        background: "#fff",
        borderRadius: "24px",
        boxShadow: "0 18px 55px rgba(20,50,35,.10)",
        textAlign: "center"
      }}>
        <div style={{ fontSize: "42px" }}>🌱</div>
        <p style={{ color: "#27865f", fontWeight: "700" }}>MANAOORU</p>
        <h1>Welcome! / స్వాగతం! / स्वागत है!</h1>
        <h2>Which language are you comfortable with?</h2>
        <p>మీకు ఏ భాషలో సౌకర్యంగా ఉంటుంది?</p>
        <p>आप किस भाषा में सहज हैं?</p>

        <div style={{
          display: "grid",
          gap: "14px",
          marginTop: "28px"
        }}>
          {[
            { code: "te", label: "తెలుగు", sub: "Telugu" },
            { code: "hi", label: "हिन्दी", sub: "Hindi" },
            { code: "en", label: "English", sub: "English" }
          ].map(item => (
            <button
              key={item.code}
              onClick={() => onChoose(item.code)}
              style={{
                padding: "18px",
                border: "1px solid #dce8df",
                borderRadius: "14px",
                background: "#fff",
                cursor: "pointer",
                fontSize: "18px",
                display: "flex",
                justifyContent: "space-between"
              }}
            >
              <strong>{item.label}</strong>
              <span style={{ color: "#718078" }}>{item.sub} →</span>
            </button>
          ))}
        </div>

        <p style={{
          marginTop: "24px",
          color: "#718078",
          fontSize: "13px"
        }}>
          You can change your language anytime.
        </p>
      </section>
    </main>
  );
}


// ==========================================
// MAIN APP
// ==========================================

function App() {
  const [uiLanguage, setUiLanguage] = useState(
    localStorage.getItem("manaLanguage") || ""
  );

  const [page, setPage] = useState("home");
  const [token, setToken] = useState(
    localStorage.getItem("manaToken") || ""
  );

  const [user, setUser] = useState(null);
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const t = translations[uiLanguage] || translations.en;

  function changeUiLanguage(language) {
    setUiLanguage(language);
    localStorage.setItem("manaLanguage", language);
  }

  useEffect(() => {
    if (!token) {
      setUser(null);
      setComplaints([]);
      return;
    }

    let active = true;

    async function loadUserData() {
      setLoading(true);

      try {
        const [profileData, complaintData] = await Promise.all([
          apiRequest("/profile", {}, token),
          apiRequest("/complaints", {}, token)
        ]);

        if (!active) return;

        setUser(profileData.user);
        setComplaints(complaintData.complaints);

      } catch (err) {
        if (!active) return;

        localStorage.removeItem("manaToken");
        setToken("");
        setUser(null);
        setComplaints([]);
        setError(err.message);
        setPage("login");

      } finally {
        if (active) setLoading(false);
      }
    }

    loadUserData();

    return () => {
      active = false;
    };
  }, [token]);

  function navigate(destination) {
    setPage(destination);
    setError("");
    setMessage("");
    window.scrollTo(0, 0);
  }

  async function login(email, password) {
    const data = await apiRequest("/login", {
      method: "POST",
      body: JSON.stringify({ email, password })
    });

    localStorage.setItem("manaToken", data.access_token);
    setToken(data.access_token);
    setMessage(t.loginSuccess);
    setPage("dashboard");
  }

  async function register(name, email, password) {
    await apiRequest("/register", {
      method: "POST",
      body: JSON.stringify({ name, email, password })
    });

    setMessage(t.registerSuccess);
    setPage("login");
  }

  function logout() {
    localStorage.removeItem("manaToken");
    setToken("");
    setUser(null);
    setComplaints([]);
    setMessage(t.logoutSuccess);
    setPage("home");
  }

  async function addComplaint(complaint) {
    const data = await apiRequest("/complaints", {
      method: "POST",
      body: JSON.stringify(complaint)
    }, token);

    const updated = await apiRequest("/complaints", {}, token);

    setComplaints(updated.complaints);
    setMessage(data.message);
    navigate("complaints");
  }

  async function refreshComplaints() {
    const data = await apiRequest("/complaints", {}, token);
    setComplaints(data.complaints);
  }

  if (!uiLanguage) {
    return <LanguageWelcome onChoose={changeUiLanguage} />;
  }

  const isAdmin = user?.role === "admin";

  return (
    <div>
      <header className="navbar">
        <button className="logo" onClick={() => navigate("home")}>
          <span className="logo-icon">మ</span>
          <span>Mana<span className="green">Ooru</span></span>
        </button>

        <nav>
          <button onClick={() => navigate("home")}>{t.home}</button>
          <button onClick={() => navigate("dashboard")}>{t.dashboard}</button>
          <button onClick={() => navigate("complaints")}>{t.complaints}</button>
          {isAdmin && (
            <button onClick={() => navigate("admin")}>{t.admin}</button>
          )}
        </nav>

        <div className="nav-right">
          <LanguagePicker
            language={uiLanguage}
            onChange={changeUiLanguage}
          />

          {user ? (
            <>
              <span className="welcome">{t.hello}, {user.name}</span>
              <button className="outline-btn" onClick={logout}>
                {t.logout}
              </button>
            </>
          ) : (
            <button
              className="primary-btn"
              onClick={() => navigate("login")}
            >
              {t.loginSignup}
            </button>
          )}
        </div>
      </header>

      {message && (
        <div className="toast" onClick={() => setMessage("")}>
          {message} ✕
        </div>
      )}

      {error && (
        <div className="toast error" onClick={() => setError("")}>
          {error} ✕
        </div>
      )}

      {loading ? (
        <section className="page">
          <h2>{t.loading}</h2>
        </section>
      ) : (
        <>
          {page === "home" && (
            <Home navigate={navigate} t={t} />
          )}

          {page === "login" && (
            <Login onLogin={login} navigate={navigate} t={t} />
          )}

          {page === "register" && (
            <Register onRegister={register} navigate={navigate} t={t} />
          )}

          {page === "dashboard" && (
            <Dashboard
              user={user}
              complaints={complaints}
              navigate={navigate}
              t={t}
              language={uiLanguage}
            />
          )}

          {page === "submit" && (
            <SubmitComplaint
              onSubmit={addComplaint}
              token={token}
              t={t}
              uiLanguage={uiLanguage}
            />
          )}

          {page === "complaints" && (
            <Complaints
              complaints={complaints}
              onRefresh={refreshComplaints}
              t={t}
              language={uiLanguage}
            />
          )}

          {page === "admin" && (
            isAdmin
              ? <Admin token={token} t={t} language={uiLanguage} />
              : <section className="page"><h2>{t.adminRequired}</h2></section>
          )}
        </>
      )}

      <footer>
        <h2>ManaOoru 🌱</h2>
        <p>{t.footer}</p>
        <small>© 2026 ManaOoru | {t.footerText}</small>
      </footer>
    </div>
  );
}


// ==========================================
// HOME PAGE
// ==========================================

function Home({ navigate, t }) {
  const issueLabels = {
    Roads: t.roads,
    Garbage: t.garbage,
    Water: t.water,
    Streetlights: t.streetlights,
    Drainage: t.drainage,
    Other: t.other
  };

  return (
    <>
      <section className="hero">
        <div className="hero-content">
          <span className="tag">{t.heroTag}</span>
          <h1>{t.heroTitle}</h1>
          <p>{t.heroText}</p>

          <div className="hero-buttons">
            <button
              className="primary-btn big-btn"
              onClick={() => navigate("submit")}
            >
              {t.report} →
            </button>

            <button
              className="outline-btn big-btn"
              onClick={() => navigate("dashboard")}
            >
              {t.explore}
            </button>
          </div>

          <div className="hero-note">
            🌿 {t.speak} · {t.submitStep} · {t.track}
          </div>
        </div>

        <div className="hero-art">
          <div className="circle-art">
            <span>మన ఊరు</span>
            <small>OUR COMMUNITY</small>
            <div>🌳</div>
          </div>

          <div className="floating-card">🎙️ {t.speak}</div>
          <div className="floating-card second-card">✅ {t.track}</div>
        </div>
      </section>

      <section className="section">
        <div className="section-heading">
          <span className="tag">{t.how}</span>
          <h2>{t.howTitle}</h2>
          <p>{t.howSub}</p>
        </div>

        <div className="steps">
          <div className="step-card">
            <span>01</span>
            <div>🎙️</div>
            <h3>{t.speak}</h3>
            <p>{t.speakText}</p>
          </div>

          <div className="step-card">
            <span>02</span>
            <div>📝</div>
            <h3>{t.submitStep}</h3>
            <p>{t.submitStepText}</p>
          </div>

          <div className="step-card">
            <span>03</span>
            <div>📊</div>
            <h3>{t.track}</h3>
            <p>{t.trackText}</p>
          </div>
        </div>
      </section>

      <section className="section category-section">
        <div className="section-heading">
          <span className="tag">{t.issues}</span>
          <h2>{t.attention}</h2>
        </div>

        <div className="category-grid">
          {categories.map(category => (
            <div className="category-card" key={category.name}>
              <span>{category.icon}</span>
              <h3>{issueLabels[category.name]}</h3>
            </div>
          ))}
        </div>
      </section>

      <section className="cta">
        <h2>{t.cta}</h2>
        <p>{t.start}</p>
        <button
          className="white-btn"
          onClick={() => navigate("submit")}
        >
          {t.submitComplaint} →
        </button>
      </section>
    </>
  );
}


// ==========================================
// LOGIN
// ==========================================

function Login({ onLogin, navigate, t }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      await onLogin(email, password);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="form-page">
      <form className="form-card" onSubmit={handleSubmit}>
        <span className="tag">MANAOORU</span>
        <h2>{t.welcomeBack}</h2>
        <p>{t.loginAccess}</p>

        <label>{t.email}</label>
        <input
          type="email"
          value={email}
          onChange={event => setEmail(event.target.value)}
          placeholder={t.enterEmail}
          required
        />

        <label>{t.password}</label>
        <input
          type="password"
          value={password}
          onChange={event => setPassword(event.target.value)}
          placeholder={t.enterPassword}
          required
        />

        {error && <p className="error">{error}</p>}

        <button
          className="primary-btn full-btn"
          type="submit"
          disabled={loading}
        >
          {loading ? t.loggingIn : `${t.login} →`}
        </button>

        <p>
          {t.noAccount}{" "}
          <button
            type="button"
            className="text-btn"
            onClick={() => navigate("register")}
          >
            {t.signup}
          </button>
        </p>
      </form>
    </section>
  );
}


// ==========================================
// REGISTER
// ==========================================

function Register({ onRegister, navigate, t }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (password.length < 8) {
      return setError(t.passwordLength);
    }

    if (password !== confirmPassword) {
      return setError(t.passwordMatch);
    }

    setLoading(true);

    try {
      await onRegister(name, email, password);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="form-page">
      <form className="form-card" onSubmit={handleSubmit}>
        <span className="tag">{t.join}</span>
        <h2>{t.createAccount}</h2>
        <p>{t.becomePart}</p>

        <label>{t.fullName}</label>
        <input
          value={name}
          onChange={event => setName(event.target.value)}
          placeholder={t.enterName}
          required
        />

        <label>{t.email}</label>
        <input
          type="email"
          value={email}
          onChange={event => setEmail(event.target.value)}
          placeholder={t.enterEmail}
          required
        />

        <label>{t.password}</label>
        <input
          type="password"
          value={password}
          onChange={event => setPassword(event.target.value)}
          placeholder={t.minPassword}
          minLength={8}
          required
        />

        <label>{t.confirmPassword}</label>
        <input
          type="password"
          value={confirmPassword}
          onChange={event => setConfirmPassword(event.target.value)}
          placeholder={t.confirmPassword}
          required
        />

        {error && <p className="error">{error}</p>}

        <button className="primary-btn full-btn" disabled={loading}>
          {loading ? t.creating : `${t.createAccount} →`}
        </button>

        <p>
          {t.already}{" "}
          <button
            type="button"
            className="text-btn"
            onClick={() => navigate("login")}
          >
            {t.login}
          </button>
        </p>
      </form>
    </section>
  );
}


// ==========================================
// DASHBOARD
// ==========================================

function Stat({ title, value }) {
  return (
    <div className="stat-card">
      <span>✳</span>
      <h2>{value}</h2>
      <p>{title}</p>
    </div>
  );
}


function Dashboard({ user, complaints, navigate, t, language }) {
  const pending = complaints.filter(
    complaint => complaint.status === "Pending"
  ).length;

  const progress = complaints.filter(
    complaint => complaint.status === "In Progress"
  ).length;

  const resolved = complaints.filter(
    complaint => complaint.status === "Resolved"
  ).length;

  return (
    <section className="page">
      <div className="page-heading">
        <div>
          <span className="tag">{t.dashboardTag}</span>
          <h1>{t.hello}{user ? `, ${user.name}` : ""}! 👋</h1>
          <p>{t.overview}</p>
        </div>

        <button
          className="primary-btn"
          onClick={() => navigate("submit")}
        >
          + {t.reportIssue}
        </button>
      </div>

      <div className="stats">
        <Stat title={t.total} value={complaints.length} />
        <Stat title={t.pending} value={pending} />
        <Stat title={t.progress} value={progress} />
        <Stat title={t.resolved} value={resolved} />
      </div>

      <div className="panel">
        <div className="panel-heading">
          <h2>{t.recent}</h2>
          <button
            className="text-btn"
            onClick={() => navigate("complaints")}
          >
            {t.viewAll} →
          </button>
        </div>

        <ComplaintList
          complaints={complaints.slice(0, 5)}
          t={t}
          language={language}
        />
      </div>
    </section>
  );
}


// ==========================================
// SUBMIT COMPLAINT + WHISPER + AI
// ==========================================


function SubmitComplaint({ onSubmit, token, t, uiLanguage }) {
  const [category, setCategory] = useState("Roads");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [detectedLanguage, setDetectedLanguage] = useState("unknown");

  const [listening, setListening] = useState(false);
  const [transcribing, setTranscribing] = useState(false);

  const [classification, setClassification] = useState(null);
  const [translatedText, setTranslatedText] = useState("");
  const [error, setError] = useState("");

  const [analyzing, setAnalyzing] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const recorderRef = useRef(null);
  const streamRef = useRef(null);
  const audioChunksRef = useRef([]);

  function changeDescription(value) {
    setDescription(value);
    setClassification(null);
    setTranslatedText("");
    setError("");
    setDetectedLanguage("unknown");
  }

  // AUTOMATIC LANGUAGE DETECTION + AI CLASSIFICATION
  

  async function analyzeComplaint(
  textToAnalyze = description,
  languageOverride = null
) {
  setError("");
  setClassification(null);
  setTranslatedText("");

  if (!token) {
    setError(t.loginFirst);
    return false;
  }

  const originalText = String(textToAnalyze || "").trim();

  if (originalText.length < 5) {
    setError(t.shortComplaint);
    return false;
  }

  setAnalyzing(true);

  try {
    // Pass the authentication token and detected language.
    const detection = await detectAndTranslateToEnglish(
      originalText,
      token,
      languageOverride
    );

    setDetectedLanguage(detection.detectedLanguage);

    // Send the English translation to the AI classifier.
    const result = await apiRequest(
      "/classify",
      {
        method: "POST",
        body: JSON.stringify({
          description: detection.englishText
        })
      },
      token
    );

    if (!result?.category) {
      throw new Error(
        "The AI classifier did not return a category. Please try again."
      );
    }

    setTranslatedText(detection.englishText);
    setClassification(result);
    setCategory(result.category);

    return true;

  } catch (err) {
    setError(err.message || "Unable to analyze this complaint.");
    return false;

  } finally {
    setAnalyzing(false);
  }
}
  // START MULTILINGUAL VOICE RECORDING

  async function startVoice() {
    setError("");

    if (!token) {
      setError(t.loginFirst);
      return;
    }

    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
      setError(
        "Voice recording is not supported in this browser. Please use an updated version of Chrome or type your complaint."
      );
      return;
    }

    if (listening || transcribing || analyzing || submitting) {
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true
      });

      streamRef.current = stream;
      audioChunksRef.current = [];

      const preferredMimeType =
        MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
          ? "audio/webm;codecs=opus"
          : MediaRecorder.isTypeSupported("audio/webm")
            ? "audio/webm"
            : "";

      const recorder = preferredMimeType
        ? new MediaRecorder(stream, { mimeType: preferredMimeType })
        : new MediaRecorder(stream);

      recorderRef.current = recorder;

      recorder.ondataavailable = event => {
        if (event.data && event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      recorder.onerror = () => {
        setError("Voice recording failed. Please try again.");
        setListening(false);
        stream.getTracks().forEach(track => track.stop());
      };

      // AUTOMATICALLY TRANSCRIBE AND CLASSIFY WHEN STOP IS PRESSED

      recorder.onstop = async () => {
        stream.getTracks().forEach(track => track.stop());
        streamRef.current = null;
        setListening(false);

        const audioBlob = new Blob(audioChunksRef.current, {
          type: recorder.mimeType || "audio/webm"
        });

        audioChunksRef.current = [];

        if (!audioBlob.size) {
          setError("No audio was recorded. Please try speaking again.");
          setTranscribing(false);
          return;
        }

        setTranscribing(true);
        setError("");

        try {
          const formData = new FormData();

          formData.append(
            "audio",
            audioBlob,
            "complaint.webm"
          );

          const response = await fetch(`${API}/transcribe`, {
            method: "POST",
            headers: {
              Authorization: `Bearer ${token}`
            },
            body: formData
          });

          const transcriptionData = await response.json();

          if (!response.ok) {
            throw new Error(
              transcriptionData.error || "Unable to transcribe the recording."
            );
          }

          const transcript = String(
            transcriptionData.transcript || ""
          ).trim();

          if (transcript.length < 5) {
            throw new Error(
              "The recognized complaint is too short. Please try again."
            );
          }

          const previousText = description.trim();

          const combinedText = previousText
            ? `${previousText} ${transcript}`
            : transcript;

          setDescription(combinedText);
          setDetectedLanguage(
            transcriptionData.language || "unknown"
          );

          // Automatically detect, translate and classify.
          await analyzeComplaint(
  combinedText,
  transcriptionData.language
);

        } catch (err) {
          setError(
            err.message || "Voice transcription failed. Please try again."
          );

        } finally {
          setTranscribing(false);
        }
      };

      recorder.start();

      setListening(true);
      setClassification(null);
      setTranslatedText("");

    } catch (err) {
      setError(
        err.name === "NotAllowedError"
          ? "Microphone permission was denied. Please allow microphone access in your browser."
          : "Unable to access the microphone. Please check your microphone and try again."
      );

      setListening(false);

      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
      }
    }
  }

  // STOP RECORDING

  function stopVoice() {
    const recorder = recorderRef.current;

    if (recorder && recorder.state === "recording") {
      setTranscribing(true);
      recorder.stop();
    }

    setListening(false);
  }

  // SUBMIT FINAL COMPLAINT

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (!token) {
      return setError(t.submitLogin);
    }

    if (description.trim().length < 5) {
      return setError(t.enterComplaint);
    }

    if (!location.trim()) {
      return setError(t.enterIssueLocation);
    }

    if (!classification) {
      return setError(t.analyzeFirst);
    }

    if (listening || transcribing || analyzing) {
      return setError(
        "Please wait until voice processing and AI classification are complete."
      );
    }

    setSubmitting(true);

    try {
      const languageCode = String(
        detectedLanguage || "en"
      ).toLowerCase();

      const savedLanguage = languageCode === "te"
        ? "te-IN"
        : languageCode === "hi"
          ? "hi-IN"
          : languageCode === "en"
            ? "en-IN"
            : languageCode;

      await onSubmit({
        category,
        description: description.trim(),
        location: location.trim(),
        language: savedLanguage
      });

    } catch (err) {
      setError(err.message || "Unable to submit the complaint.");

    } finally {
      setSubmitting(false);
    }
  }

  // STOP MICROPHONE WHEN LEAVING THE PAGE

  useEffect(() => {
    return () => {
      if (
        recorderRef.current &&
        recorderRef.current.state === "recording"
      ) {
        recorderRef.current.stop();
      }

      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const confidence = Number(classification?.confidence);

  const confidenceText = Number.isFinite(confidence)
    ? `${(confidence * 100).toFixed(1)}%`
    : "Not available";

  const languageNames = {
    te: "Telugu / తెలుగు",
    hi: "Hindi / हिन्दी",
    en: "English",
    unknown: "Detecting..."
  };

  const detectedLanguageName = languageNames[detectedLanguage]
    || detectedLanguage.toUpperCase();

  const processing = transcribing || analyzing;

  return (
    <section className="form-page">
      <form
        className="form-card wide-form"
        onSubmit={handleSubmit}
      >
        <span className="tag">{t.makeVoice}</span>

        <h1>{t.reportTitle}</h1>

        <p>
          Describe your problem in any language. ManaOoru will automatically
          recognize, translate, and classify your complaint.
        </p>

        {/* VOICE RECORDING */}

        <div className="voice-box">
          <span style={{ fontSize: "28px" }}>🎙️</span>

          <div style={{ flex: 1 }}>
            <b>
              {listening
                ? "Recording your complaint..."
                : transcribing
                  ? "Recognizing your speech..."
                  : analyzing
                    ? t.analyzing
                    : t.voice}
            </b>

            <p>
              {listening
                ? "Speak naturally. Press Stop when you finish."
                : "Speak naturally in the language you are comfortable with."}
            </p>
          </div>

          <button
            type="button"
            className={listening ? "stop-btn" : "primary-btn"}
            onClick={listening ? stopVoice : startVoice}
            disabled={processing || submitting}
          >
            {listening ? t.stop : t.startSpeaking}
          </button>
        </div>

        {/* TEXT INPUT */}

        <label style={{ marginTop: "22px" }}>
          {t.describe}
        </label>

        <textarea
          rows="5"
          value={description}
          onChange={event => changeDescription(event.target.value)}
          placeholder={t.typeSpeak}
          required
          disabled={processing || submitting || listening}
        />

        {/* DONE BUTTON BELOW THE TEXT BOX */}

        <div style={{
          display: "flex",
          justifyContent: "flex-end",
          marginTop: "12px"
        }}>
          <button
            type="button"
            className="primary-btn"
            onClick={() => analyzeComplaint()}
            disabled={
              processing ||
              listening ||
              submitting ||
              description.trim().length < 5 ||
              !token
            }
            style={{
              minWidth: "110px",
              padding: "11px 24px",
              borderRadius: "8px",
              opacity:
                processing || listening || submitting ||
                description.trim().length < 5 || !token
                  ? 0.6
                  : 1,
              cursor:
                processing || listening || submitting ||
                description.trim().length < 5 || !token
                  ? "not-allowed"
                  : "pointer"
            }}
          >
            {processing ? t.analyzing : "Done"}
          </button>
        </div>

        <p style={{
          fontSize: "13px",
          color: "#718078",
          marginTop: "7px"
        }}>
          Click Done after typing to run the AI classifier.
          For voice, press Stop and classification starts automatically.
        </p>

        {/* DETECTED LANGUAGE */}

        {detectedLanguage !== "unknown" && (
          <div
            className="panel"
            style={{
              marginTop: "14px",
              padding: "12px 15px"
            }}
          >
            <b>
              {t.languageDetected}: {detectedLanguageName}
            </b>
          </div>
        )}

        {/* ENGLISH TRANSLATION */}

        {translatedText && (
          <div
            className="panel"
            style={{
              marginTop: "15px",
              padding: "15px"
            }}
          >
            <b>{t.englishAI}</b>
            <p>{translatedText}</p>
          </div>
        )}

        {/* AI CLASSIFICATION RESULT */}

        {classification && (
          <div
            className="panel"
            style={{
              marginTop: "15px",
              padding: "18px",
              border: "1px solid #86b98d"
            }}
          >
            <h3>🤖 {t.result}</h3>

            <p>
              <b>{t.predicted}:</b>{" "}
              {categoryLabels[uiLanguage][classification.category]
                || classification.category}
            </p>

            <p>
              <b>{t.confidence}:</b> {confidenceText}
            </p>

            {classification.needs_confirmation
              ? (
                <p style={{ color: "#b7791f" }}>
                  ⚠️ {t.uncertain}
                </p>
              )
              : (
                <p style={{ color: "green" }}>
                  ✓ {t.verify}
                </p>
              )}
          </div>
        )}

        {/* CATEGORY CONFIRMATION */}

        <label>{t.confirmCategory}</label>

        <select
          value={category}
          onChange={event => setCategory(event.target.value)}
          disabled={processing || submitting}
        >
          {categories.map(item => (
            <option key={item.name} value={item.name}>
              {categoryLabels[uiLanguage][item.name]}
            </option>
          ))}
        </select>

        {/* LOCATION */}

        <label>{t.location}</label>

        <input
          value={location}
          onChange={event => setLocation(event.target.value)}
          placeholder={t.enterLocation}
          required
          disabled={submitting}
        />

        {error && (
          <p className="error">{error}</p>
        )}

        {/* FINAL SUBMISSION */}

        <button
          className="primary-btn full-btn"
          type="submit"
          disabled={
            submitting ||
            processing ||
            listening ||
            !classification
          }
        >
          {submitting
            ? t.submitting
            : `${t.submitComplaint} →`}
        </button>
      </form>
    </section>
  );
}


// ==========================================
// COMPLAINT LIST
// ==========================================

function ComplaintList({ complaints, t, language }) {
  if (!complaints.length) {
    return (
      <div className="empty">
        <span>📋</span>
        <h3>{t.noComplaints}</h3>
        <p>{t.noComplaintsText}</p>
      </div>
    );
  }

  return (
    <div className="complaint-list">
      {complaints.map(complaint => (
        <div
          className="complaint-item"
          key={complaint.complaint_id}
        >
          <div>
            <b>
              {categoryLabels[language][complaint.category]
                || complaint.category}
            </b>

            <p>{complaint.description}</p>

            <small>
              MO-{complaint.complaint_id} · {complaint.location} · {complaint.created_at}
            </small>
          </div>

          <Status
            status={complaint.status}
            language={language}
          />
        </div>
      ))}
    </div>
  );
}


// ==========================================
// STATUS
// ==========================================

function Status({ status, language }) {
  return (
    <span className={`status ${status.toLowerCase().replace(" ", "-")}`}>
      {statusLabels[language][status] || status}
    </span>
  );
}


// ==========================================
// COMPLAINT HISTORY
// ==========================================

function Complaints({ complaints, onRefresh, t, language }) {
  const [filter, setFilter] = useState("All");
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const filtered = filter === "All"
    ? complaints
    : complaints.filter(complaint => complaint.status === filter);

  async function refresh() {
    setRefreshing(true);
    setError("");

    try {
      await onRefresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setRefreshing(false);
    }
  }

  const filters = [
    ["All", t.all],
    ["Pending", t.pending],
    ["In Progress", t.progress],
    ["Resolved", t.resolved]
  ];

  return (
    <section className="page">
      <div className="page-heading">
        <div>
          <span className="tag">{t.history}</span>
          <h1>{t.myComplaints}</h1>
          <p>{t.historyText}</p>
        </div>

        <button
          className="outline-btn"
          onClick={refresh}
          disabled={refreshing}
        >
          {refreshing ? t.refreshing : `↻ ${t.refresh}`}
        </button>
      </div>

      <div className="filters">
        {filters.map(([value, label]) => (
          <button
            key={value}
            className={filter === value ? "filter-active" : ""}
            onClick={() => setFilter(value)}
          >
            {label}
          </button>
        ))}
      </div>

      {error && <p className="error">{error}</p>}

      <div className="panel">
        <ComplaintList
          complaints={filtered}
          t={t}
          language={language}
        />
      </div>
    </section>
  );
}


// ==========================================
// ADMIN
// ==========================================

function Admin({ token, t, language }) {
  const [complaints, setComplaints] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  async function loadComplaints() {
    setError("");

    try {
      const data = await apiRequest(
        "/admin/complaints",
        {},
        token
      );

      setComplaints(data.complaints);

    } catch (err) {
      setError(err.message);

    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadComplaints();
  }, [token]);

  async function updateStatus(id, status) {
    setError("");

    try {
      await apiRequest(`/admin/complaints/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ status })
      }, token);

      await loadComplaints();

    } catch (err) {
      setError(err.message);
    }
  }

  const pending = complaints.filter(
    complaint => complaint.status === "Pending"
  ).length;

  const progress = complaints.filter(
    complaint => complaint.status === "In Progress"
  ).length;

  const resolved = complaints.filter(
    complaint => complaint.status === "Resolved"
  ).length;

  if (loading) {
    return (
      <section className="page">
        <h2>{t.loading}</h2>
      </section>
    );
  }

  return (
    <section className="page">
      <span className="tag">{t.admin}</span>
      <h1>{t.adminTitle}</h1>
      <p>{t.adminText}</p>

      {error && <p className="error">{error}</p>}

      <div className="stats">
        <Stat title={t.total} value={complaints.length} />
        <Stat title={t.pending} value={pending} />
        <Stat title={t.progress} value={progress} />
        <Stat title={t.resolved} value={resolved} />
      </div>

      <div className="panel">
        <h2>{t.manage}</h2>

        {complaints.length === 0
          ? (
            <div className="empty">{t.noManage}</div>
          )
          : complaints.map(complaint => (
            <div
              className="admin-item"
              key={complaint.complaint_id}
            >
              <div>
                <b>
                  MO-{complaint.complaint_id} ·{" "}
                  {categoryLabels[language][complaint.category]
                    || complaint.category}
                </b>

                <p>{complaint.description}</p>

                <small>
                  {t.reportedBy} {complaint.user_name} · {complaint.location}
                </small>
              </div>

              <select
                value={complaint.status}
                onChange={event => updateStatus(
                  complaint.complaint_id,
                  event.target.value
                )}
              >
                <option value="Pending">{t.pending}</option>
                <option value="In Progress">{t.progress}</option>
                <option value="Resolved">{t.resolved}</option>
              </select>
            </div>
          ))}
      </div>
    </section>
  );
}


export default App;
