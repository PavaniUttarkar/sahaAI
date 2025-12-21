import { useState, useEffect, useRef, useCallback } from 'react';
import GoogleInputTool from 'google-input-tool';

// Language codes that need transliteration (Indian languages)
const INDIC_LANGUAGES = {
    'hi-IN': 'hi',      // Hindi
    'te-IN': 'te',      // Telugu
    'ta-IN': 'ta',      // Tamil
    'ml-IN': 'ml',      // Malayalam
    'kn-IN': 'kn',      // Kannada
    'mr-IN': 'mr',      // Marathi
    'gu-IN': 'gu',      // Gujarati
    'pa-IN': 'pa',      // Punjabi
    'bn-IN': 'bn'       // Bengali
};

export const useVoice = (onResult, lang = 'en-US') => {
    const [isListening, setIsListening] = useState(false);
    const [isSpeaking, setIsSpeaking] = useState(false);
    const [transcript, setTranscript] = useState(''); // Final transcript
    const [interimTranscript, setInterimTranscript] = useState(''); // Live partials
    const recognitionRef = useRef(null);
    const synthRef = useRef(window.speechSynthesis);

    // Function to transliterate romanized text to native script
    const transliterate = async (text, targetLang) => {
        try {
            console.log(`🔤 Transliterating "${text}" to ${targetLang}...`);
            const transliterator = new GoogleInputTool();
            const result = await transliterator.transliterate(text, targetLang);
            console.log(`✅ Transliteration result:`, result);

            // Google Input Tool returns an array of suggestions, take the first one
            if (result && result.length > 0 && result[0].length > 0) {
                return result[0][0];
            }
            return text; // Fallback to original if transliteration fails
        } catch (error) {
            console.error('❌ Transliteration error:', error);
            return text; // Fallback to original on error
        }
    };

    const startListening = useCallback(() => {
        if (!('webkitSpeechRecognition' in window)) {
            alert("Voice not supported. Please use Chrome.");
            return;
        }

        if (isListening) {
            recognitionRef.current?.stop();
            return;
        }

        if (isSpeaking) {
            synthRef.current.cancel();
        }

        const recognition = new window.webkitSpeechRecognition();
        recognition.continuous = false; // Set to true if you want to keep listening
        recognition.interimResults = true; // Key change for live feedback
        recognition.lang = lang; // Use dynamic language

        console.log('🎙️ Voice Recognition Starting with language:', lang);

        recognition.onstart = () => {
            console.log("Started listening...");
            setIsListening(true);
            setInterimTranscript('');
        };

        recognition.onend = () => {
            console.log("Stopped listening.");
            setIsListening(false);
            setInterimTranscript('');
        };

        recognition.onerror = (event) => {
            console.error("Speech Error:", event.error);
            setIsListening(false);
            if (event.error === 'not-allowed') {
                alert("Please allow microphone access.");
            }
        };

        recognition.onresult = async (event) => {
            let final = '';
            let interim = '';

            for (let i = event.resultIndex; i < event.results.length; ++i) {
                if (event.results[i].isFinal) {
                    final += event.results[i][0].transcript;
                } else {
                    interim += event.results[i][0].transcript;
                }
            }

            if (interim) setInterimTranscript(interim);
            if (final) {
                console.log("Final Heard (romanized):", final);

                // Check if we need to transliterate for Indian languages
                const targetLang = INDIC_LANGUAGES[lang];
                let finalText = final;

                if (targetLang) {
                    // Transliterate romanized text to native script
                    finalText = await transliterate(final, targetLang);
                    console.log("Final Heard (native script):", finalText);
                }

                setTranscript(finalText);
                if (onResult) onResult(finalText);
            }
        };

        recognitionRef.current = recognition;
        recognition.start();

    }, [isListening, onResult, lang]); // Add lang to dependencies so it updates when language changes

    const speak = useCallback((text) => {
        if (!text) return;

        synthRef.current.cancel();
        const utterance = new SpeechSynthesisUtterance(text);

        const setVoice = () => {
            const voices = synthRef.current.getVoices();
            // Priority: Match Language > Match English (fallback) > First available
            const preferredVoice = voices.find(v => v.lang.includes(lang.split('-')[0]) || v.lang === lang)
                || voices.find(v => v.name.includes("Female") || v.name.includes("US"))
                || voices[0];
            utterance.voice = preferredVoice;
        };

        if (synthRef.current.getVoices().length === 0) {
            synthRef.current.onvoiceschanged = setVoice;
        } else {
            setVoice();
        }

        utterance.rate = 0.9;
        utterance.onstart = () => setIsSpeaking(true);
        utterance.onend = () => setIsSpeaking(false);
        utterance.onerror = () => setIsSpeaking(false);

        synthRef.current.speak(utterance);
    }, []);

    return { isListening, isSpeaking, transcript, interimTranscript, startListening, speak };
};
