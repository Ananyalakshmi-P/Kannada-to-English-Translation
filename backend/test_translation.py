import streamlit as st
from deep_translator import GoogleTranslator
import json

# Custom CSS to make the UI more subtle
st.markdown("""
    <style>
    .main {
        font-family: -apple-system, system-ui, BlinkMacSystemFont, "Segoe UI", Roboto, Ubuntu;
    }
    h1 {
        font-size: 1.5rem !important;
        font-weight: 400 !important;
    }
    .stTextArea label {
        font-size: 1rem !important;
        font-weight: 400 !important;
    }
    .stSelectbox label {
        font-size: 1rem !important;
        font-weight: 400 !important;
    }
    .stMarkdown {
        font-size: 0.9rem !important;
    }
    </style>
""", unsafe_allow_html=True)

# Regional context information with variations in meaning
regional_context = {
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
}

def translate_text(text, region):
    if not text:
        return "Please enter some text to translate."
    
    # Initialize results
    translation_results = []
    
    # Add regional context (with more subtle formatting)
    translation_results.append(f"Selected Region: {region}")
    translation_results.append(f"Context: {regional_context[region.lower()]['description']}")
    translation_results.append("―――")
    
    # Check for region-specific terms
    region_dict = regional_context.get(region.lower(), {}).get("common_terms", {})
    regional_terms_found = []
    
    # First pass: find all regional terms
    for kannada, english in region_dict.items():
        if kannada in text:
            regional_terms_found.append(f"• {kannada} → {english}")
            
            # Check for different meanings in other regions
            for other_region, content in regional_context.items():
                if other_region.lower() != region.lower() and kannada in content["common_terms"]:
                    regional_terms_found.append(f"  In {other_region}: {content['common_terms'][kannada]}")
    
    # Get general translation
    try:
        translator = GoogleTranslator(source='kn', target='en')
        general_translation = translator.translate(text)
        
        # Add regional terms if found
        if regional_terms_found:
            translation_results.append("Regional Terms Found:")
            translation_results.extend(regional_terms_found)
            translation_results.append("―――")
        
        # Add general translation
        translation_results.append("Translation:")
        translation_results.append(general_translation)
        
    except Exception as e:
        return f"Translation error: {str(e)}"
    
    return "\n".join(translation_results)

# Streamlit UI with more subtle styling
st.title("Karnataka Regional Dialect Translator")
st.write("Explore how words change meaning across different regions of Karnataka")

# Input text
text_input = st.text_area("Enter Kannada Text", placeholder="Type or paste Kannada text here...")

# Region selection with descriptions
region = st.selectbox(
    "Select Region",
    ["Bengaluru", "Mangaluru", "Mysuru"],
    help="Choose a region to understand local meanings"
)

# Translate button with subtle styling
if st.button("Translate", help="Click to translate the text"):
    if text_input:
        translation = translate_text(text_input, region)
        st.markdown("―――")
        st.write(translation)
    else:
        st.info("Please enter some text to translate.")

# Example section with subtle formatting
with st.expander("Examples"):
    st.write("Try these sample texts:")
    st.markdown("""
    **Words with regional variations:**
    ```
    ಬೋಂಡಾ ತಿನ್ನೋಣ
    ```
    
    **Mangaluru:**
    ```
    ನಾನು ಕಡಲ ತೀರದಲ್ಲಿ ಮೀನು ಹಿಡಿಯಲು ಬೋಟು ಹತ್ತಿದೆ.
    ```
    
    **Bengaluru:**
    ```
    ರಸ್ತೆಯಲ್ಲಿ ಸಿಗ್ನಲ್ ಬಳಿ ಬಸ್ಸು ನಿಂತಿದೆ.
    ```
    
    **Mysuru:**
    ```
    ದಸರಾ ಸಮಯದಲ್ಲಿ ಅರಮನೆ ಬಹಳ ಸುಂದರವಾಗಿರುತ್ತದೆ.
    ```
    """)
