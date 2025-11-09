interface RegionalData {
  description: string;
  common_terms: { [key: string]: string };
}

interface DictionaryData {
  [key: string]: RegionalData;
}

export const regionalContext: DictionaryData = {
  "mangaluru": {
    "description": "Coastal Karnataka dialect, known for its unique intonation and coastal terminology",
    "common_terms": {
      "ಬೋಂಡಾ": "Tender Coconut (regional meaning, different from Bangalore's fritters)",
      "ತೆಂಗಿನಕಾಯಿ": "Mature Coconut (used in coastal cuisine)",
      "ಮೀನು": "Fish (specifically refers to sea fish)",
      "ಕಡಲ": "Sea/Ocean (commonly used in daily conversation)",
      "ಬೋಟು": "Fishing Boat (specifically fishing vessel)",
      "ಗೊಲಿ ಬಜೆ": "Goli Baje (Mangaluru-style deep fried snack)",
      "ಪಡ್ಡೆ": "Traditional coastal market",
      "ಕಡ್ಲೆ": "Chickpea (used in coastal snacks)",
      "ಸೊಪ್ಪು": "Leafy vegetables (coastal varieties)",
      "ಮಸಾಲೆ ದೋಸೆ": "Spicy dosa (coastal style with fish curry)",
      "ಹೋಟೆಲ್": "Small local eatery (typically serving fish meals)",
      "ಅಂಗಡಿ": "Small shop (usually selling fish or coastal products)"
    }
  },
  "bengaluru": {
    "description": "Urban Kannada with modern terminology and English influences",
    "common_terms": {
      "ಬೋಂಡಾ": "Fritters/Pakoda (different from Mangaluru's tender coconut meaning)",
      "ತೆಂಗಿನಕಾಯಿ": "Tender Coconut (commonly used term for tender coconut)",
      "ರಸ್ತೆ": "Road/Street (urban context)",
      "ಬಸ್ಸು": "Public Bus (city transport)",
      "ಮಾರುಕಟ್ಟೆ": "Modern Market/Shopping Area",
      "ದೋಸೆ": "Dosa (Bangalore style)",
      "ಹೋಟೆಲ್": "Restaurant (modern dining establishment)",
      "ಸಿಗ್ನಲ್": "Traffic Signal",
      "ಕಡ್ಲೆ": "Peanuts (street snack)",
      "ಸೊಪ್ಪು": "Leafy vegetables (urban market varieties)",
      "ಮಸಾಲೆ ದೋಸೆ": "Masala Dosa (Bangalore street style)",
      "ಅಂಗಡಿ": "Modern retail shop"
    }
  },
  "mysuru": {
    "description": "Traditional Karnataka dialect with royal heritage influence",
    "common_terms": {
      "ಬೋಂಡಾ": "Traditional sweet fritters (local variation)",
      "ತೆಂಗಿನಕಾಯಿ": "Coconut (used in traditional sweets)",
      "ಅರಮನೆ": "Palace (specifically Mysore Palace)",
      "ಮೈಸೂರು ಪಾಕ್": "Mysore Pak (traditional sweet)",
      "ದಸರಾ": "Dasara festival (royal celebration)",
      "ರಾಜ ಬೀದಿ": "Royal Street",
      "ಮೈಸೂರು ಮಸಾಲ ದೋಸೆ": "Mysore Masala Dosa (unique spicy red chutney)",
      "ಚಾಮುಂಡಿ ಬೆಟ್ಟ": "Chamundi Hills",
      "ಕಡ್ಲೆ": "Chickpea (used in traditional snacks)",
      "ಸೊಪ್ಪು": "Leafy vegetables (traditional varieties)",
      "ಹೋಟೆಲ್": "Traditional restaurant (heritage style)",
      "ಅಂಗಡಿ": "Traditional shop (often selling local specialties)"
    }
  }
};

// Function to update the dictionary data
export const updateDictionary = (newData: DictionaryData) => {
  // Update the in-memory dictionary
  Object.assign(regionalContext, newData);
  
  // Save to localStorage for persistence
  localStorage.setItem('kannadaDictionary', JSON.stringify(newData));
};

// Function to load saved dictionary data
export const loadSavedDictionary = (): DictionaryData => {
  const saved = localStorage.getItem('kannadaDictionary');
  if (saved) {
    return JSON.parse(saved);
  }
  return regionalContext;
};
