import { useState, useRef, useEffect } from 'react';
import Dictionary from './components/Dictionary';

function App() {
  const [isRecording, setIsRecording] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<{
    kannada_text: string;
    english_text: string;
    audio: string;
    translation_accuracy: number;
    cloning_accuracy: number;
  } | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [activeSection, setActiveSection] = useState('home');
  const [showInterface, setShowInterface] = useState(false);
  const [isDictionaryOpen, setIsDictionaryOpen] = useState(false);

  const mediaRecorder = useRef<MediaRecorder | null>(null);
  const audioChunks = useRef<Blob[]>([]);
  const [recordingTime, setRecordingTime] = useState(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (isRecording) {
      timerRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
      setRecordingTime(0);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRecording]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorder.current = new MediaRecorder(stream);
      audioChunks.current = [];

      mediaRecorder.current.ondataavailable = (event) => {
        audioChunks.current.push(event.data);
      };

      mediaRecorder.current.onstop = () => {
        const audioBlob = new Blob(audioChunks.current, { type: 'audio/wav' });
        processAudio(audioBlob);
      };

      mediaRecorder.current.start();
      setIsRecording(true);
      setError(null);
    } catch (err: any) {
      setError('Error accessing microphone: ' + err.message);
    }
  };

  const stopRecording = () => {
    if (mediaRecorder.current && isRecording) {
      mediaRecorder.current.stop();
      setIsRecording(false);
      mediaRecorder.current.stream.getTracks().forEach(track => track.stop());
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      processAudio(file);
    }
  };

  const processAudio = async (audioData: Blob) => {
    setLoading(true);
    setError(null);
    setResults(null);
    setAudioUrl(null);

    try {
      // Test backend connection
      const testResponse = await fetch('http://127.0.0.1:5000/test');
      if (!testResponse.ok) {
        throw new Error('Please try again. Make sure to speak clearly in Kannada.');
      }

      // Create form data
      const formData = new FormData();
      formData.append('audio', audioData, 'audio.wav');

      // Make API call
      const response = await fetch('http://127.0.0.1:5000/process', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Please try again. Make sure to speak clearly in Kannada.');
      }

      const data = await response.json();
      console.log('Server response:', data);

      if (data.error) {
        throw new Error('Please try again. Make sure to speak clearly in Kannada.');
      }

      setResults(data);

      if (data.audio) {
        try {
          const audioBlob = new Blob(
            [Uint8Array.from(atob(data.audio), c => c.charCodeAt(0))],
            { type: 'audio/wav' }
          );
          setAudioUrl(URL.createObjectURL(audioBlob));
        } catch (audioError: any) {
          console.error('Error creating audio blob:', audioError);
          setError('Please try again. The audio could not be processed.');
        }
      }
    } catch (err: any) {
      console.error('Error:', err);
      setError(err.message || 'Please try again. Make sure to speak clearly in Kannada.');
    } finally {
      setLoading(false);
    }
  };

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
      setActiveSection(sectionId);
    }
  };

  const handleTryItClick = () => {
    setShowInterface(true);
    // Add a small delay to ensure the interface is rendered before scrolling
    setTimeout(() => {
      const element = document.getElementById('recording-interface');
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 100);
  };

  const handleDictionaryClose = () => {
    setIsDictionaryOpen(false);
    window.location.reload();
  };

  return (
    <div className="min-h-screen bg-[#4A148C]">
      {/* Navigation */}
      <nav className="bg-[#4A148C]/90 backdrop-blur-md border-b border-white/10 fixed w-full z-50 shadow-lg">
        <div className="container mx-auto px-6 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-3">
              <img src="/translate.png" alt="Translate" className="w-8 h-8 object-contain" />
              <span className="text-xl font-bold text-white">KannadaTranslate</span>
            </div>
            <div className="flex space-x-8">
              {[
                { name: 'Features', id: 'features' },
                { name: 'How it Works', id: 'how-it-works' },
                { name: 'Try It', id: 'try-it' },
                { name: 'Dictionary', id: 'dictionary', onClick: () => setIsDictionaryOpen(true) }
              ].map((item) => (
                <button
                  key={item.name}
                  onClick={item.onClick || (() => scrollToSection(item.id))}
                  className={`text-sm font-medium transition-all
                    ${activeSection === item.id ? 'text-white' : 'text-white/70 hover:text-white'}`}
                >
                  {item.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Main content */}
        <div className="space-y-8">
          {/* Hero Section */}
          <div className="container mx-auto px-6 pt-32 pb-20 text-center">
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-6">
              Kannada Language Translation &<br />Voice Cloning
            </h1>
            <p className="text-xl text-white/80 mb-12 max-w-2xl mx-auto">
              Transform Kannada speech into English language while preserving the speaker's voice
            </p>
            <button 
              onClick={handleTryItClick}
              className="bg-white text-[#4A148C] px-8 py-4 rounded-full font-semibold
                hover:bg-white/90 transition-all duration-200"
            >
              Try It Now
            </button>
          </div>

          {/* Features Section */}
          <div id="features" className="bg-white py-20 scroll-mt-20">
            <div className="container mx-auto px-6">
              <h2 className="text-3xl font-bold text-[#4A148C] text-center mb-16">Features</h2>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                {[
                  {
                    icon: '🎙️',
                    title: 'Real-time Speech Recognition',
                    description: 'Advanced speech recognition specifically trained for Kannada language'
                  },
                  {
                    icon: '🌐',
                    title: 'Universal Translation',
                    description: 'Accurate translation to multiple global languages'
                  },
                  {
                    icon: '🗣️',
                    title: 'Voice Cloning',
                    description: 'Preserve the speaker\'s voice characteristics in translated audio'
                  },
                  {
                    icon: '🧠',
                    title: 'AI-Powered',
                    description: 'State-of-the-art AI models for precise translation and natural speech'
                  }
                ].map((feature, index) => (
                  <div
                    key={index}
                    className="bg-gray-50 rounded-lg p-6 border border-gray-100
                      hover:shadow-lg hover:border-[#4A148C]/20 transition-all duration-300"
                  >
                    <div className="text-4xl mb-4">{feature.icon}</div>
                    <h3 className="text-xl font-semibold mb-2 text-[#4A148C]">{feature.title}</h3>
                    <p className="text-gray-600">{feature.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* How It Works Section */}
          <div id="how-it-works" className="bg-white py-20 border-t border-gray-100 scroll-mt-20">
            <div className="container mx-auto px-6">
              <h2 className="text-3xl font-bold text-[#4A148C] text-center mb-16">How It Works</h2>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                {[
                  {
                    number: '01',
                    title: 'Record Speech',
                    description: 'Speak in Kannada and our system will capture your voice'
                  },
                  {
                    number: '02',
                    title: 'AI Processing',
                    description: 'Advanced AI models process and analyze the speech patterns'
                  },
                  {
                    number: '03',
                    title: 'Translation',
                    description: 'Content is accurately translated while preserving context'
                  },
                  {
                    number: '04',
                    title: 'Voice Synthesis',
                    description: 'Generate natural sounding speech in the target language'
                  }
                ].map((step, index) => (
                  <div key={index} className="text-center">
                    <div className="text-[#8E24AA] text-4xl font-light mb-4">{step.number}</div>
                    <h3 className="text-[#4A148C] text-xl font-semibold mb-2">{step.title}</h3>
                    <p className="text-gray-600">{step.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Try It Now Section */}
          <div id="try-it" className="py-20 scroll-mt-20">
            <div className="container mx-auto px-6 text-center">
              <h2 className="text-3xl font-bold text-white mb-6">Ready to Try It?</h2>
              <p className="text-xl text-white/80 mb-12 max-w-2xl mx-auto">
                Experience the power of our Kannada voice translation technology
              </p>
              <button 
                onClick={handleTryItClick}
                disabled={loading}
                className="bg-white text-[#4A148C] px-8 py-4 rounded-full font-semibold
                  hover:bg-white/90 transition-all duration-200 text-lg
                  disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Try It Now
              </button>
            </div>
          </div>

          {/* Recording Interface */}
          {showInterface && (
            <div id="recording-interface" className="container mx-auto px-6 py-12 scroll-mt-24">
              <div className="bg-white rounded-lg p-8 shadow-lg max-w-3xl mx-auto">
                <div className="flex flex-col items-center space-y-6">
                  {/* Recording Controls */}
                  <div className="flex items-center space-x-4">
                    <button
                      onClick={isRecording ? stopRecording : startRecording}
                      disabled={loading}
                      className={`px-6 py-3 rounded-full font-semibold flex items-center space-x-2
                        ${isRecording 
                          ? 'bg-red-500 text-white hover:bg-red-600' 
                          : 'bg-[#4A148C] text-white hover:bg-[#6A1B9A]'
                        } transition-all duration-200 disabled:opacity-50`}
                    >
                      <span>{isRecording ? '■' : '●'}</span>
                      <span>{isRecording ? 'Stop Recording' : 'Start Recording'}</span>
                      {isRecording && <span className="ml-2">{formatTime(recordingTime)}</span>}
                    </button>

                    <input
                      type="file"
                      id="audio-upload"
                      accept="audio/*"
                      onChange={handleFileUpload}
                      className="hidden"
                      disabled={loading}
                    />
                    <label
                      htmlFor="audio-upload"
                      className="px-6 py-3 rounded-full font-semibold border-2 border-[#4A148C] text-[#4A148C]
                        hover:bg-[#4A148C] hover:text-white cursor-pointer transition-all duration-200
                        disabled:opacity-50 flex items-center space-x-2"
                    >
                      <span>📁</span>
                      <span>Upload Audio</span>
                    </label>
                  </div>

                  {/* Loading State */}
                  {loading && (
                    <div className="text-center py-8">
                      <div className="w-16 h-16 border-4 border-[#4A148C] border-t-transparent rounded-full animate-spin mx-auto"></div>
                      <p className="mt-4 text-[#4A148C]">Processing your audio...</p>
                    </div>
                  )}

                  {/* Results */}
                  {results && !loading && (
                    <div className="w-full space-y-6">
                      <div className="space-y-2">
                        <h3 className="text-xl font-semibold text-[#4A148C]">Kannada Text:</h3>
                        <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                          {results.kannada_text}
                        </div>
                      </div>
                      <div className="space-y-2">
                        <h3 className="text-xl font-semibold text-[#4A148C] flex justify-between items-center">
                          <span>English Translation:</span>
                          <button
                            className="text-sm px-3 py-1 rounded-full bg-[#4A148C] text-white hover:bg-[#6A1B9A] transition-all"
                            title="Translation accuracy score"
                          >
                            Accuracy: {results.translation_accuracy}%
                          </button>
                        </h3>
                        <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                          {results.english_text}
                        </div>
                      </div>
                      {audioUrl && (
                        <div className="space-y-2">
                          <h3 className="text-xl font-semibold text-[#4A148C] flex justify-between items-center">
                            <span>Synthesized Speech:</span>
                            <button
                              className="text-sm px-3 py-1 rounded-full bg-[#4A148C] text-white hover:bg-[#6A1B9A] transition-all"
                              title="Voice cloning similarity score"
                            >
                              Similarity: {results.cloning_accuracy}%
                            </button>
                          </h3>
                          <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                            <audio controls className="w-full">
                              <source src={audioUrl} type="audio/wav" />
                              Your browser does not support the audio element.
                            </audio>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Error Message */}
                  {error && (
                    <div className="w-full bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg text-center">
                      <p className="font-medium mb-1">Oops! Something went wrong</p>
                      <p className="text-sm">{error}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Dictionary Modal */}
      <Dictionary isOpen={isDictionaryOpen} onClose={handleDictionaryClose} />

      {/* Footer */}
      <footer className="bg-white/5 backdrop-blur-sm border-t border-white/10">
        <div className="container mx-auto px-6 py-6 text-center text-white/70">
          &copy; {new Date().getFullYear()} KannadaTranslate. All rights reserved.
        </div>
      </footer>
    </div>
  );
}

export default App;
