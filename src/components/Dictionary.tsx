import { useState, useEffect } from 'react';
import { regionalContext, updateDictionary, loadSavedDictionary } from '../data/dictionaryData';

interface DictionaryProps {
  isOpen: boolean;
  onClose: () => void;
}

interface WordSuggestion {
  word: string;
  meaning: string;
  regions: string[];
  customRegion?: string;
  context: string;
}

const Dictionary = ({ isOpen, onClose }: DictionaryProps) => {
  const [selectedRegion, setSelectedRegion] = useState('bengaluru');
  const [searchTerm, setSearchTerm] = useState('');
  const [lastSearched, setLastSearched] = useState<string | null>(null);
  const [showSuggestionForm, setShowSuggestionForm] = useState(false);
  const [dictionaryData, setDictionaryData] = useState(regionalContext);
  const [suggestion, setSuggestion] = useState<WordSuggestion>({
    word: '',
    meaning: '',
    regions: ['bengaluru'],
    customRegion: '',
    context: ''
  });
  const [pendingSuggestions, setPendingSuggestions] = useState<WordSuggestion[]>([]);

  useEffect(() => {
    // Load saved dictionary data when component mounts
    const savedData = loadSavedDictionary();
    setDictionaryData(savedData);
    
    // Load pending suggestions
    const savedSuggestions = localStorage.getItem('pendingSuggestions');
    if (savedSuggestions) {
      setPendingSuggestions(JSON.parse(savedSuggestions));
    }
  }, []);

  const regions = [...Object.keys(dictionaryData), 'other'];

  const handleSuggestionSubmit = async () => {
    if (!suggestion.word.trim() || !suggestion.meaning.trim() || suggestion.regions.length === 0) {
      alert('Please fill in the word, meaning, and select at least one region.');
      return;
    }

    if (suggestion.regions.includes('other') && !suggestion.customRegion?.trim()) {
      alert('Please specify the custom region name.');
      return;
    }

    // Add the new word to the dictionary for all selected regions
    const updatedDictionary = { ...dictionaryData };
    
    suggestion.regions.forEach(region => {
      if (region === 'other' && suggestion.customRegion) {
        // Add new region if it doesn't exist
        if (!updatedDictionary[suggestion.customRegion]) {
          updatedDictionary[suggestion.customRegion] = {
            description: `Custom region: ${suggestion.customRegion}`,
            common_terms: {}
          };
        }
        updatedDictionary[suggestion.customRegion].common_terms[suggestion.word] = 
          `${suggestion.meaning}${suggestion.context ? ` (${suggestion.context})` : ''}`;
      } else if (region !== 'other') {
        updatedDictionary[region].common_terms[suggestion.word] = 
          `${suggestion.meaning}${suggestion.context ? ` (${suggestion.context})` : ''}`;
      }
    });

    // Update both local state and the dictionary file
    setDictionaryData(updatedDictionary);
    updateDictionary(updatedDictionary);

    // Add to pending suggestions for review
    const newPendingSuggestions = [...pendingSuggestions, suggestion];
    setPendingSuggestions(newPendingSuggestions);
    localStorage.setItem('pendingSuggestions', JSON.stringify(newPendingSuggestions));

    alert('Your suggested word has been added to the dictionary and will be reviewed by our team.');
    setShowSuggestionForm(false);
    setSuggestion({
      word: '',
      meaning: '',
      regions: ['bengaluru'],
      customRegion: '',
      context: ''
    });

    // If the word was searched for, show it in the results
    if (searchTerm === suggestion.word) {
      setSearchTerm(suggestion.word);
    }
  };

  const handleRegionToggle = (region: string) => {
    setSuggestion(prev => {
      const newRegions = prev.regions.includes(region)
        ? prev.regions.filter(r => r !== region)
        : [...prev.regions, region];
      
      // If 'other' is removed, clear the custom region
      if (region === 'other' && !newRegions.includes('other')) {
        return {
          ...prev,
          regions: newRegions,
          customRegion: ''
        };
      }
      
      return {
        ...prev,
        regions: newRegions
      };
    });
  };

  const handleSuggestionChange = (field: keyof WordSuggestion, value: any) => {
    setSuggestion(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const findWordInAllRegions = (word: string) => {
    const results: { region: string; meaning: string; term: string }[] = [];
    let exactMatch = false;
    
    Object.entries(dictionaryData).forEach(([region, data]) => {
      Object.entries(data.common_terms).forEach(([term, meaning]) => {
        if (term.toLowerCase() === word.toLowerCase()) {
          exactMatch = true;
        }
        if (term.toLowerCase().includes(word.toLowerCase()) || 
            (meaning as string).toLowerCase().includes(word.toLowerCase())) {
          results.push({ region, term, meaning: meaning as string });
        }
      });
    });
    
    return { results, exactMatch };
  };

  const handleSearch = (value: string) => {
    setSearchTerm(value);
    if (value.trim()) {
      setLastSearched(value.trim());
      setSuggestion(prev => ({
        ...prev,
        word: value.trim()
      }));
    } else {
      setLastSearched(null);
    }
    setShowSuggestionForm(false);
  };

  const { results: filteredTerms, exactMatch } = searchTerm
    ? findWordInAllRegions(searchTerm)
    : { results: Object.entries(dictionaryData[selectedRegion as keyof typeof dictionaryData].common_terms)
        .map(([term, meaning]) => ({ region: selectedRegion, term, meaning: meaning as string })),
      exactMatch: false };

  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-[60]"
         onClick={handleBackdropClick}>
      <div className="bg-[#4A148C] text-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-hidden">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold">Regional Dictionary</h2>
            <button
              onClick={onClose}
              className="text-white/70 hover:text-white"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div className="mb-6">
            <input
              type="text"
              placeholder="Search for a word..."
              value={searchTerm}
              onChange={(e) => handleSearch(e.target.value)}
              className="w-full p-3 rounded-lg bg-white/10 border border-white/20 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-white/30"
            />
          </div>

          {!searchTerm && !showSuggestionForm && (
            <div className="mb-6">
              <label className="block mb-2 font-medium">Select Region:</label>
              <select
                value={selectedRegion}
                onChange={(e) => setSelectedRegion(e.target.value)}
                className="w-full p-3 rounded-lg bg-white/10 border border-white/20 text-white focus:outline-none focus:ring-2 focus:ring-white/30"
              >
                {regions.map((region) => (
                  <option key={region} value={region} className="bg-[#4A148C]">
                    {region.charAt(0).toUpperCase() + region.slice(1)}
                  </option>
                ))}
              </select>
              
              <p className="mt-3 text-white/80 bg-white/5 p-4 rounded-lg">
                {dictionaryData[selectedRegion as keyof typeof dictionaryData].description}
              </p>
            </div>
          )}

          <div className="overflow-y-auto max-h-[50vh] pr-2 custom-scrollbar">
            {showSuggestionForm ? (
              <div className="bg-white/5 p-6 rounded-lg">
                <h3 className="text-xl font-bold mb-4">Suggest a New Word</h3>
                <div className="space-y-4">
                  <div>
                    <label className="block mb-2">Word</label>
                    <input
                      type="text"
                      value={suggestion.word}
                      onChange={(e) => handleSuggestionChange('word', e.target.value)}
                      className="w-full p-3 rounded-lg bg-white/10 border border-white/20 text-white"
                      placeholder="Enter the word in Kannada"
                    />
                  </div>
                  <div>
                    <label className="block mb-2">Meaning</label>
                    <textarea
                      value={suggestion.meaning}
                      onChange={(e) => handleSuggestionChange('meaning', e.target.value)}
                      className="w-full p-3 rounded-lg bg-white/10 border border-white/20 text-white h-24"
                      placeholder="Enter the meaning in English"
                    />
                  </div>
                  <div>
                    <label className="block mb-2">Regions (Select all that apply)</label>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      {regions.map((region) => (
                        <label
                          key={region}
                          className={`flex items-center p-3 rounded-lg border cursor-pointer transition-colors ${
                            suggestion.regions.includes(region)
                              ? 'bg-purple-600/40 border-purple-400'
                              : 'bg-white/10 border-white/20'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={suggestion.regions.includes(region)}
                            onChange={() => handleRegionToggle(region)}
                            className="mr-2"
                          />
                          <span className="capitalize">{region}</span>
                        </label>
                      ))}
                    </div>
                    {suggestion.regions.includes('other') && (
                      <div className="mt-2">
                        <input
                          type="text"
                          value={suggestion.customRegion}
                          onChange={(e) => handleSuggestionChange('customRegion', e.target.value)}
                          placeholder="Enter custom region name"
                          className="w-full p-3 rounded-lg bg-white/10 border border-white/20 text-white"
                        />
                      </div>
                    )}
                  </div>
                  <div>
                    <label className="block mb-2">Usage Context (Optional)</label>
                    <textarea
                      value={suggestion.context}
                      onChange={(e) => handleSuggestionChange('context', e.target.value)}
                      placeholder="Example: Used in daily conversation, specific to certain situations, etc."
                      className="w-full p-3 rounded-lg bg-white/10 border border-white/20 text-white h-24"
                    />
                  </div>
                  <div className="flex space-x-4 pt-4">
                    <button
                      onClick={handleSuggestionSubmit}
                      className="px-6 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
                    >
                      Submit Suggestion
                    </button>
                    <button
                      onClick={() => setShowSuggestionForm(false)}
                      className="px-6 py-2 bg-white/10 text-white rounded-lg hover:bg-white/20 transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="grid gap-4">
                {searchTerm ? (
                  <>
                    {filteredTerms.length > 0 ? (
                      <>
                        {!exactMatch && lastSearched && (
                          <div className="p-4 bg-yellow-500/20 border border-yellow-500/30 rounded-lg">
                            <p className="text-yellow-200">
                              The word "{lastSearched}" is not found in our dictionary. 
                              Below are similar matches.
                            </p>
                            <button
                              onClick={() => {
                                setShowSuggestionForm(true);
                                setSuggestion(prev => ({ ...prev, word: lastSearched }));
                              }}
                              className="mt-2 px-4 py-2 bg-yellow-500/30 text-yellow-200 rounded-lg hover:bg-yellow-500/40 transition-colors"
                            >
                              Suggest this word
                            </button>
                          </div>
                        )}
                        {filteredTerms.map((result, index) => (
                          <div key={index} className="p-4 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 transition-colors">
                            <div className="font-bold text-white/90">
                              {result.term} ({result.region})
                            </div>
                            <div className="mt-1 text-white/80">{result.meaning}</div>
                          </div>
                        ))}
                      </>
                    ) : (
                      <div className="space-y-4">
                        <div className="text-center text-white/60 py-8">
                          No results found for "{lastSearched}"
                        </div>
                        <div className="p-4 bg-yellow-500/20 border border-yellow-500/30 rounded-lg">
                          <p className="text-yellow-200 mb-2">
                            This word is not in our dictionary yet. You can help improve our dictionary by:
                          </p>
                          <ul className="list-disc list-inside text-yellow-200/80 space-y-1 mb-4">
                            <li>Checking the spelling</li>
                            <li>Trying a different variation of the word</li>
                            <li>Suggesting this word to be added to the dictionary</li>
                          </ul>
                          <button
                            onClick={() => {
                              setShowSuggestionForm(true);
                              setSuggestion(prev => ({ ...prev, word: lastSearched || '' }));
                            }}
                            className="px-4 py-2 bg-yellow-500/30 text-yellow-200 rounded-lg hover:bg-yellow-500/40 transition-colors"
                          >
                            Suggest this word
                          </button>
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  filteredTerms.map((result, index) => (
                    <div key={index} className="p-4 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 transition-colors">
                      <div className="font-bold text-lg text-white/90">{result.term}</div>
                      <div className="mt-1 text-white/80">{result.meaning}</div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dictionary;
