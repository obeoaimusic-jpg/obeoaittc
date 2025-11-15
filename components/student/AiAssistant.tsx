import React, { useState, useRef, useEffect } from 'react';
import { Course, AssistantMessage, LANGUAGE_CODES, Topic } from '../../types';
import * as geminiService from '../../services/geminiService';
import { AIAvatarIcon, MicrophoneIcon, SendIcon, PaperClipIcon, XCircleIcon } from '../icons';
import Spinner from '../Spinner';
import AudioPlayer from '../AudioPlayer';
import { useAppContext } from '../../context';

const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

interface AiAssistantProps {
  course: Course;
  topic: Topic;
  onClose: () => void;
}

const AiAssistant: React.FC<AiAssistantProps> = ({ course, topic, onClose }) => {
  const { state, language, t, dispatch, currentUser } = useAppContext();
  const { systemSafetyInstruction } = state;
  const [messages, setMessages] = useState<AssistantMessage[]>([
    { sender: 'ai', text: t('assistantGreeting', { courseTitle: course.title }) }
  ]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);
  const [image, setImage] = useState<{ file: File, base64: string } | null>(null);
  
  const recognitionRef = useRef<any>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };
  
  useEffect(scrollToBottom, [messages]);
  
  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = 'auto';
      textarea.style.height = `${textarea.scrollHeight}px`;
    }
  }, [inputText]);

  useEffect(() => {
    if (!SpeechRecognition) return;

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.lang = LANGUAGE_CODES[language];
    recognition.interimResults = false;
    
    recognition.onresult = (event: any) => {
      const transcript = event.results[event.results.length - 1][0].transcript;
      setInputText(transcript);
    };
    recognition.onend = () => setIsListening(false);
    recognition.onerror = (event: any) => {
      console.error("Speech recognition error", event.error);
      if (event.error === 'not-allowed') {
        setMicError(t('microphonePermissionDenied'));
      }
      setIsListening(false);
    };
    recognitionRef.current = recognition;

  }, [language, t]);

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onloadend = () => {
            setImage({
                file,
                base64: reader.result as string,
            });
        };
        reader.readAsDataURL(file);
    }
    e.target.value = '';
  };

  const removeImage = () => {
    setImage(null);
  };

  const handleSend = async () => {
    if ((!inputText.trim() && !image) || isLoading) return;

    const userMessage: AssistantMessage = { 
        sender: 'user', 
        text: inputText,
        imageBase64: image?.base64,
    };
    
    dispatch({ 
        type: 'LOG_DOUBT', 
        payload: { studentId: currentUser.id, courseId: course.id, topicId: topic.id, question: inputText } 
    });

    setMessages(prev => [...prev, userMessage]);
    
    const currentInputText = inputText;
    const currentImageBase64 = image?.base64;
    
    setInputText('');
    setImage(null);
    setIsLoading(true);

    try {
      const { text, audioBase64 } = await geminiService.answerStudentQuestion(currentInputText, course, topic, language, systemSafetyInstruction, currentImageBase64);
      const aiMessage: AssistantMessage = { sender: 'ai', text, audioBase64 };
      setMessages(prev => [...prev, aiMessage]);
    } catch (error) {
      console.error("Error getting answer:", error);
      const errorMessage: AssistantMessage = { sender: 'ai', text: t('answerError') };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleMicClick = () => {
    setMicError(null);
    const recognition = recognitionRef.current;
    if (!recognition) {
        alert(t('speechRecognitionNotSupported'));
        return;
    }
    if (isListening) {
      recognition.stop();
    } else {
      try {
        recognition.start();
        setIsListening(true);
      } catch (e) {
        console.error("Could not start speech recognition:", e);
        setIsListening(false);
      }
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-end" onClick={onClose}>
        <div 
          className="w-full glass-panel shadow-2xl rounded-t-2xl flex flex-col h-[80vh] max-h-[600px] animate-fade-in-up" 
          onClick={e => e.stopPropagation()}
        >
          <header className="bg-gray-950/50 p-4 rounded-t-2xl flex justify-between items-center flex-shrink-0 cursor-pointer border-b border-gray-700/50" onClick={onClose}>
            <div className="w-12 h-1.5 bg-gray-600 rounded-full mx-auto absolute top-2 left-1/2 -translate-x-1/2"></div>
            <h3 className="font-bold text-white text-center w-full">{t('aiAssistant')}</h3>
          </header>
          
          <div className="flex-grow p-4 overflow-y-auto space-y-4">
            {messages.map((msg, index) => (
              <div key={index} className={`flex items-start gap-2.5 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                {msg.sender === 'ai' && (
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gray-900 flex items-center justify-center mt-1 ring-1 ring-gray-700">
                      <AIAvatarIcon className={`h-5 w-5 text-indigo-400 ${msg.audioBase64 ? 'animate-subtle-pulse' : ''}`} />
                  </div>
                )}
                <div className={`max-w-xs md:max-w-md p-3 rounded-xl ${msg.sender === 'user' ? 'bg-indigo-600 text-white' : 'bg-gray-700 text-gray-200'}`}>
                  {msg.sender === 'user' && msg.imageBase64 && (
                    <div className="mb-2">
                        <img src={msg.imageBase64} alt="User upload" className="max-w-full h-auto rounded-lg" />
                    </div>
                  )}
                  {msg.text && <p className="text-sm whitespace-pre-wrap">{msg.text}</p>}
                  {msg.sender === 'ai' && msg.audioBase64 && (
                    <div className="mt-2">
                        <AudioPlayer audioBase64={msg.audioBase64} />
                    </div>
                  )}
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex items-start gap-2.5 justify-start">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gray-900 flex items-center justify-center mt-1 ring-1 ring-gray-700"><AIAvatarIcon className="h-5 w-5 text-indigo-400" /></div>
                  <div className="max-w-xs p-3 rounded-xl bg-gray-700"><Spinner size="sm" /></div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <footer className="flex-shrink-0 p-3 border-t border-gray-700/50">
            {micError && <p className="text-xs text-red-400 text-center mb-2">{micError}</p>}
            {image && (
                <div className="relative p-2 bg-black/20 rounded-lg w-fit mb-2">
                    <img src={image.base64} alt="Preview" className="max-h-24 rounded-md" />
                    <button onClick={removeImage} className="absolute -top-2 -right-2 bg-gray-900 rounded-full text-white hover:bg-gray-700">
                        <XCircleIcon className="h-6 w-6" />
                    </button>
                </div>
            )}
            <div className="flex items-end space-x-2">
                <input type="file" ref={fileInputRef} onChange={handleImageSelect} accept="image/*" className="hidden" />
                <button onClick={() => fileInputRef.current?.click()} className="p-2 text-gray-400 hover:text-white rounded-full hover:bg-white/10" aria-label="Attach image">
                    <PaperClipIcon className="h-6 w-6" />
                </button>
                <textarea
                    ref={textareaRef}
                    value={isListening ? t('listeningPlaceholder') : inputText}
                    onChange={e => setInputText(e.target.value)}
                    onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
                    placeholder={t('typeYourQuestion')}
                    className="flex-grow form-input p-2.5 rounded-xl text-sm max-h-24 resize-none"
                    rows={1}
                />
                <button 
                  onClick={handleMicClick} 
                  className={`p-2 rounded-full hover:bg-white/10 ${isListening ? 'text-red-500' : 'text-gray-400 hover:text-white'}`}
                  aria-label={isListening ? t('stopListening') : t('startListening')}
                >
                  <MicrophoneIcon className="h-6 w-6" />
                </button>
                <button 
                  onClick={handleSend} 
                  disabled={(!inputText.trim() && !image) || isLoading} 
                  className="btn-primary p-2.5 rounded-full"
                  aria-label={t('sendMessage')}
                >
                  <SendIcon className="h-6 w-6" />
                </button>
            </div>
          </footer>
        </div>
    </div>
  );
};

export default AiAssistant;
