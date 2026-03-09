import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

const resources = {
  en: {
    translation: {
      "app_name": "PS-CRM",
      "tagline": "Public Service Civic Redressal Management",
      "report_issue": "Report an Issue",
      "track_complaint": "Track Complaint",
      "hero_title": "Your Voice, Government Action.",
      "hero_desc": "Report civic issues with AI-powered analysis. Track resolution in real-time.",
      "resolved_24h": "Resolved (24h)",
      "active_complaints": "Active Complaints",
      "categories": {
        "POTHOLE": "Pothole",
        "SEWAGE": "Sewage",
        "WATER_SUPPLY": "Water Supply",
        "ELECTRICITY": "Electricity",
        "GARBAGE": "Garbage",
        "STREET_LIGHT": "Street Light",
        "PUBLIC_PROPERTY": "Public Property",
        "NOISE_POLLUTION": "Noise Pollution",
        "AIR_QUALITY": "Air Quality",
        "OTHER": "Other"
      },
      "status": {
        "PENDING": "Pending",
        "IN_PROGRESS": "In Progress",
        "RESOLVED": "Resolved"
      }
    }
  },
  hi: {
    translation: {
      "app_name": "पीएस-सीआरएम",
      "tagline": "सार्वजनिक सेवा नागरिक निवारण प्रबंधन",
      "report_issue": "शिकायत दर्ज करें",
      "track_complaint": "शिकायत ट्रैक करें",
      "hero_title": "आपकी आवाज़, सरकार की कार्रवाई।",
      "hero_desc": "एआई-संचालित विश्लेषण के साथ नागरिक मुद्दों की रिपोर्ट करें। वास्तविक समय में समाधान ट्रैक करें।",
      "resolved_24h": "समाधान (24घंटे)",
      "active_complaints": "सक्रिय शिकायतें",
      "categories": {
        "POTHOLE": "गड्ढा",
        "SEWAGE": "सीवेज",
        "WATER_SUPPLY": "पानी की आपूर्ति",
        "ELECTRICITY": "बिजली",
        "GARBAGE": "कचरा",
        "STREET_LIGHT": "सड़क की रोशनी",
        "PUBLIC_PROPERTY": "सार्वजनिक संपत्ति",
        "NOISE_POLLUTION": "ध्वनि प्रदूषण",
        "AIR_QUALITY": "वायु गुणवत्ता",
        "OTHER": "अन्य"
      },
      "status": {
        "PENDING": "लंबित",
        "IN_PROGRESS": "प्रगति में",
        "RESOLVED": "सुलझाया गया"
      }
    }
  },
  mr: {
    translation: {
      "app_name": "पीएस-सीआरएम",
      "tagline": "सार्वजनिक सेवा नागरी निवारण व्यवस्थापन",
      "report_issue": "तक्रार नोंदवा",
      "track_complaint": "तक्रार मागोवा",
      "hero_title": "तुमचा आवाज, सरकारची कारवाई.",
      "hero_desc": "एआय-चालित विश्लेषणासह नागरी समस्यांची तक्रार करा. रिअल-टाइममध्ये निवारण पहा.",
      "resolved_24h": "निवारण (२४ तास)",
      "active_complaints": "सक्रिय तक्रारी",
      "categories": {
        "POTHOLE": "खड्डा",
        "SEWAGE": "सांडपाणी",
        "WATER_SUPPLY": "पाणी पुरवठा",
        "ELECTRICITY": "वीज",
        "GARBAGE": "कचरा",
        "STREET_LIGHT": "रस्त्यांवरील दिवे",
        "PUBLIC_PROPERTY": "सार्वजनिक मालमत्ता",
        "NOISE_POLLUTION": "ध्वनी प्रदूषण",
        "AIR_QUALITY": "हवा गुणवत्ता",
        "OTHER": "इतर"
      },
      "status": {
        "PENDING": "प्रलंबित",
        "IN_PROGRESS": "प्रगतीपथावर",
        "RESOLVED": "निवारण झाले"
      }
    }
  }
};

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false,
    },
    detection: {
      order: ['localStorage', 'cookie', 'navigator'],
      caches: ['localStorage', 'cookie'],
    }
  });

export default i18n;
