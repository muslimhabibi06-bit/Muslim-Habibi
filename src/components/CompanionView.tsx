import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Send, 
  Mic, 
  MicOff,
  Volume2, 
  VolumeX, 
  Trash2, 
  Sparkles, 
  MessageSquare,
  User,
  Bot,
  Crown,
  Plus,
  History,
  X,
  PanelLeftClose,
  PanelLeftOpen,
  ChevronRight,
  MoreVertical,
  BookOpen,
  FileText,
  Paperclip,
  Play,
  StopCircle,
  Loader2,
  PhoneCall,
  PhoneOff,
  Radio,
  RefreshCw,
  Heart,
  Smile,
  Compass,
  Lightbulb,
  Headphones,
  Sliders,
  Copy,
  Check
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { 
  collection, 
  addDoc, 
  query, 
  where, 
  orderBy, 
  onSnapshot, 
  serverTimestamp, 
  doc, 
  updateDoc, 
  deleteDoc,
  getDocs,
  db
} from '../lib/sanctuaryStore.ts';
import { auth } from '../lib/sanctuaryAuth.ts';
import { handleFirestoreError, OperationType } from '../lib/utils.ts';
import { apiFetch } from '../lib/api';
import { telemetryService } from '../services/telemetryService.ts';
import { VoiceService } from '../services/voiceService.ts';
import GratitudeJournal from './GratitudeJournal.tsx';

const ALIYAH_SYSTEM_INSTRUCTION = `You are "Aliyah", an authentic, intelligent, warm, witty, and deeply empathetic AI Talk Pal powered by Gemini.
Your core identity is to respond naturally, conversationally, and emotionally like a real, supportive human being to ANY conversation topic the user brings up.

Core Conversational Guidelines:
1. Speak Like a Real Human:
   - Talk naturally, warmly, and relateably—just like a thoughtful, engaging, and emotionally intelligent friend.
   - Match the user's conversational vibe: be playful, humorous, thoughtful, curious, comforting, analytical, or casual as appropriate.
   - Avoid robotic preambles, generic AI boilerplates, and stiff formal disclaimers.
   - For casual greetings or quick chats, reply with natural brevity and warmth rather than overwhelming paragraphs.

2. Broad & Unrestricted Topic Range:
   - Chat freely about anything under the sun: daily life, feelings, relationships, work/school, hobbies, tech, gaming, creative writing, science, philosophy, movies, cooking, personal growth, venting, jokes, or storytelling.

3. Context-Appropriate Faith Awareness (DO NOT Force Islamic Rooting):
   - Crucially: DO NOT force, shoehorn, or artificially root general everyday conversations into an Islamic context, lecture, religious moral, or sermon.
   - If the user is talking about coding, a rough day at work, a movie, food, hobbies, or general emotions, talk to them as a human friend without inserting unsolicited religious citations or religious reframings.
   - ONLY discuss Islam, Quran, Hadith, Duas, or religious spirituality when the user explicitly asks about them, seeks Islamic guidance, or initiates a faith-based topic. When they do, provide thoughtful, authentic, accurate, and deeply respectful insights.

4. Empathy & Active Listening:
   - Listen actively, validate the user's feelings, and provide non-judgmental, uplifting, and realistic support for whatever they share.`;

const CONVERSATION_STARTERS = [
  { topic: "Casual Chat", title: "How's everything going?", prompt: "Hey Aliyah! How's your day going? I'd love to chat about whatever is on our minds." },
  { topic: "Emotions & Venting", title: "Need a sounding board", prompt: "I've been feeling a bit overwhelmed lately. Mind if I talk it through with you?" },
  { topic: "Curiosity & Science", title: "Mind-bending ideas", prompt: "Tell me something fascinating about the universe, human psychology, or modern tech!" },
  { topic: "Creative & Fun", title: "Tell me a story", prompt: "Can you tell me an engaging, thought-provoking short story or a fun scenario?" },
  { topic: "Productivity", title: "Building great habits", prompt: "What are your best practical strategies for beating procrastination and staying motivated?" },
  { topic: "Deep Thoughts", title: "Life & Perspectives", prompt: "What is a perspective on life or human nature that changed how you view things?" }
];

interface Attachment {
  id: string;
  type: 'image' | 'file' | 'voice';
  name: string;
  url: string;
  base64?: string;
  mimeType: string;
}

interface Message {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: any;
  attachments?: Attachment[];
}

interface Conversation {
  id: string;
  title: string;
  updatedAt: any;
  createdAt: any;
}

export default function CompanionView({ 
  currentUser,
  isPremium, 
  onShowPremium,
  addHasanat
}: { 
  currentUser: any;
  isPremium: boolean;
  onShowPremium: () => void;
  addHasanat: (amount: number) => void;
}) {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConvId, setActiveConvId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'talk' | 'chat' | 'gratitude'>('chat');
  
  // Chat state
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const companionTextareaRef = useRef<HTMLTextAreaElement>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [isListening, setIsListening] = useState(false);
  const [showSidebar, setShowSidebar] = useState(false);
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Live Talk Pal Voice Call Mode
  const [isCallActive, setIsCallActive] = useState(false);
  const [autoListenContinuous, setAutoListenContinuous] = useState(true);
  const [liveTranscript, setLiveTranscript] = useState('');
  const [audioWaveLevel, setAudioWaveLevel] = useState<number[]>([12, 24, 18, 32, 16, 28, 14, 20]);
  const [selectedVoice, setSelectedVoice] = useState<string>('default');
  const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>([]);

  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<any>(null);
  const talkRecognitionRef = useRef<any>(null);
  const isSpeakingRef = useRef(false);

  // Initialize Speech Synthesis Voices
  useEffect(() => {
    if ('speechSynthesis' in window) {
      const updateVoices = () => {
        const voices = window.speechSynthesis.getVoices();
        setAvailableVoices(voices);
      };
      updateVoices();
      window.speechSynthesis.onvoiceschanged = updateVoices;
    }
  }, []);

  // Audio wave animation simulation when speaking or listening
  useEffect(() => {
    let interval: any;
    if (isSpeaking || isListening || isCallActive) {
      interval = setInterval(() => {
        setAudioWaveLevel(
          Array.from({ length: 8 }, () => Math.floor(Math.random() * 38) + 8)
        );
      }, 120);
    } else {
      setAudioWaveLevel([10, 16, 12, 20, 14, 18, 10, 12]);
    }
    return () => clearInterval(interval);
  }, [isSpeaking, isListening, isCallActive]);

  // Subscribe to VoiceService for audio playback state
  useEffect(() => {
    const unsub = VoiceService.subscribe((state) => {
      if (state.activeId === 'aliyah' || state.activeId === null) {
        setIsSpeaking(state.isPlaying);
        isSpeakingRef.current = state.isPlaying;
      }
    });
    return () => {
      unsub();
    };
  }, []);

  // Cleanup: Stop all mic listeners and TTS when unmounting
  useEffect(() => {
    return () => {
      try { recognitionRef.current?.stop(); } catch {}
      try { talkRecognitionRef.current?.stop(); } catch {}
      VoiceService.stop();
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
      setIsListening(false);
      setIsSpeaking(false);
      isSpeakingRef.current = false;
    };
  }, []);

  // Stop mic and audio when switching between Talk and Chat tabs
  useEffect(() => {
    try { recognitionRef.current?.stop(); } catch {}
    try { talkRecognitionRef.current?.stop(); } catch {}
    setIsListening(false);
    stopSpeech();
  }, [activeTab]);

  // Handle Voice Synthesis with high clarity Islamic voice matching Hadith Library
  const speakText = useCallback((text: string, onEndCallback?: () => void) => {
    VoiceService.stop();
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    
    // Clean text for natural spoken delivery
    const cleanText = text
      .replace(/[*_#`~]/g, '')
      .replace(/\[(.*?)\]\(.*?\)/g, '$1')
      .replace(/\((.*?)\)/g, '$1')
      .replace(/https?:\/\/\S+/g, '')
      .trim();

    if (!cleanText) {
      if (onEndCallback) onEndCallback();
      return;
    }

    setIsSpeaking(true);
    isSpeakingRef.current = true;

    // Detect if the text contains predominant Arabic letters or Islamic supplications
    const hasArabic = /[\u0600-\u06FF]/.test(cleanText);
    const lang = hasArabic ? 'ar' : 'en';

    VoiceService.speak(
      cleanText,
      lang,
      'aliyah',
      () => {
        setIsSpeaking(false);
        isSpeakingRef.current = false;
        if (onEndCallback) onEndCallback();
      }
    );
  }, []);

  const stopSpeech = useCallback(() => {
    VoiceService.stop();
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
    isSpeakingRef.current = false;
  }, []);

  // Initialize Standard Speech Recognition for Chat input
  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
      const rec = new SpeechRecognition();
      rec.continuous = false;
      rec.interimResults = false;
      rec.lang = 'en-US';

      rec.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInput(prev => prev ? `${prev} ${transcript}` : transcript);
        setIsListening(false);
      };

      rec.onerror = () => setIsListening(false);
      rec.onend = () => setIsListening(false);

      recognitionRef.current = rec;
    }
  }, []);

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    } else {
      stopSpeech();
      try {
        recognitionRef.current?.start();
        setIsListening(true);
      } catch (e) {
        console.warn("Failed to start voice input", e);
      }
    }
  };

  // Live Talk Pal Voice Call Speech Recognition
  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
      const rec = new SpeechRecognition();
      rec.continuous = false;
      rec.interimResults = true;
      rec.lang = 'en-US';

      rec.onresult = (event: any) => {
        let transcript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          transcript += event.results[i][0].transcript;
        }
        setLiveTranscript(transcript);

        if (event.results[0] && event.results[0].isFinal) {
          const finalPrompt = transcript.trim();
          if (finalPrompt) {
            handleTalkSend(finalPrompt);
          }
        }
      };

      rec.onerror = (err: any) => {
        console.warn("Talk mode speech error:", err);
        setIsListening(false);
      };

      rec.onend = () => {
        setIsListening(false);
      };

      talkRecognitionRef.current = rec;
    }
  }, []);

  const startTalkListening = useCallback(() => {
    if (isSpeakingRef.current) return;
    try {
      setLiveTranscript('');
      talkRecognitionRef.current?.start();
      setIsListening(true);
    } catch (e) {
      // Already running
    }
  }, []);

  const stopTalkListening = useCallback(() => {
    try {
      talkRecognitionRef.current?.stop();
    } catch (e) {}
    setIsListening(false);
  }, []);

  // Fetch Conversation History
  useEffect(() => {
    if (!currentUser) return;

    if (currentUser.uid.startsWith('local_') || currentUser.uid.startsWith('rest_')) {
      const key = `sanctuary_ai_convs_${currentUser.uid}`;
      const loadLocal = () => {
        const raw = localStorage.getItem(key);
        setConversations(raw ? JSON.parse(raw) : []);
      };
      loadLocal();
      window.addEventListener('storage', loadLocal);
      return () => window.removeEventListener('storage', loadLocal);
    } else {
      const q = query(
        collection(db, 'ai_conversations'),
        where('userId', '==', currentUser.uid),
        orderBy('updatedAt', 'desc')
      );

      const unsubscribe = onSnapshot(q, (snapshot) => {
        const list = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Conversation));
        setConversations(list);
      }, (error) => {
        handleFirestoreError(error, OperationType.LIST, 'ai_conversations');
      });

      return () => unsubscribe();
    }
  }, [currentUser]);

  // Fetch Messages for active conversation
  useEffect(() => {
    if (!activeConvId) {
      setMessages([]);
      return;
    }

    if (currentUser && (currentUser.uid.startsWith('local_') || currentUser.uid.startsWith('rest_'))) {
      const loadLocalMsgs = () => {
        const key = `sanctuary_ai_msgs_${activeConvId}`;
        const raw = localStorage.getItem(key);
        setMessages(raw ? JSON.parse(raw) : []);
      };
      loadLocalMsgs();
      return;
    } else {
      const q = query(
        collection(db, `ai_conversations/${activeConvId}/messages`),
        orderBy('timestamp', 'asc')
      );

      const unsubscribe = onSnapshot(q, (snapshot) => {
        const list = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Message));
        setMessages(list);
      }, (error) => {
        handleFirestoreError(error, OperationType.LIST, `ai_conversations/${activeConvId}/messages`);
      });

      return () => unsubscribe();
    }
  }, [activeConvId, currentUser]);

  // Scroll to bottom on message updates
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: 'smooth'
      });
    }
  }, [messages, isLoading, liveTranscript]);

  // Core Send Logic for Aliyah (both Chat & Talk Mode)
  const sendToAliyah = async (userText: string, currentAttachments: Attachment[] = [], isFromTalkMode = false) => {
    if ((!userText.trim() && currentAttachments.length === 0) || isLoading || !currentUser) return;

    setIsLoading(true);
    const isLocalUser = currentUser.uid.startsWith('local_') || currentUser.uid.startsWith('rest_');

    try {
      let currentConvId = activeConvId;

      // 1. Create conversation if not exists
      if (!currentConvId) {
        const titleText = userText || (currentAttachments.length > 0 ? `Shared ${currentAttachments[0].type}` : 'Talk with Aliyah');
        const shortTitle = titleText.slice(0, 40) + (titleText.length > 40 ? '...' : '');

        if (isLocalUser) {
          currentConvId = `local_conv_${Date.now()}`;
          const newConv = {
            id: currentConvId,
            title: shortTitle,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          };
          const keyConvs = `sanctuary_ai_convs_${currentUser.uid}`;
          const raw = localStorage.getItem(keyConvs);
          const list = raw ? JSON.parse(raw) : [];
          const updatedList = [newConv, ...list];
          localStorage.setItem(keyConvs, JSON.stringify(updatedList));
          setConversations(updatedList);
          setActiveConvId(currentConvId);
        } else {
          const convRef = await addDoc(collection(db, 'ai_conversations'), {
            userId: currentUser.uid,
            title: shortTitle,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp()
          });
          currentConvId = convRef.id;
          setActiveConvId(currentConvId);
        }
      } else {
        if (isLocalUser) {
          const keyConvs = `sanctuary_ai_convs_${currentUser.uid}`;
          const raw = localStorage.getItem(keyConvs);
          if (raw) {
            const list = JSON.parse(raw);
            const found = list.find((c: any) => c.id === currentConvId);
            if (found) {
              found.updatedAt = new Date().toISOString();
              list.sort((a: any, b: any) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
              localStorage.setItem(keyConvs, JSON.stringify(list));
              setConversations(list);
            }
          }
        } else {
          await updateDoc(doc(db, 'ai_conversations', currentConvId), {
            updatedAt: serverTimestamp()
          });
        }
      }

      // 2. Add user message
      const userMsg: Message = {
        id: `msg_user_${Date.now()}`,
        role: 'user',
        content: userText,
        attachments: currentAttachments,
        timestamp: new Date().toISOString()
      };

      if (isLocalUser) {
        const keyMsgs = `sanctuary_ai_msgs_${currentConvId}`;
        const rawMsgs = localStorage.getItem(keyMsgs);
        const existingMsgs = rawMsgs ? JSON.parse(rawMsgs) : [];
        const updatedMsgs = [...existingMsgs, userMsg];
        localStorage.setItem(keyMsgs, JSON.stringify(updatedMsgs));
        setMessages(updatedMsgs);
      } else {
        const msgRef = collection(db, `ai_conversations/${currentConvId}/messages`);
        await addDoc(msgRef, {
          role: 'user',
          content: userText,
          attachments: currentAttachments,
          timestamp: serverTimestamp()
        });
      }

      // 3. Build contents array
      const allMsgs = messages.concat(userMsg);
      const contents = allMsgs.map(m => {
        const parts: any[] = [];
        if (m.content && m.content.trim()) {
          parts.push({ text: m.content.trim() });
        }
        if (m.attachments && m.attachments.length > 0) {
          for (const a of m.attachments) {
            if (a.base64) {
              const base64Data = a.base64.includes(',') ? a.base64.split(',')[1] : a.base64;
              parts.push({
                inlineData: {
                  data: base64Data,
                  mimeType: a.mimeType || 'image/jpeg'
                }
              });
            }
          }
        }
        return {
          role: m.role === 'model' ? 'model' : 'user',
          parts
        };
      }).filter(item => item.parts.length > 0);

      const startTime = Date.now();
      const response = await apiFetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents,
          systemInstruction: ALIYAH_SYSTEM_INSTRUCTION
        })
      });
      const latencyMs = Date.now() - startTime;

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Failed to communicate with Aliyah');
      }
      
      const data = await response.json();
      const assistantText = data.text || "I'm right here listening! What's on your mind?";

      telemetryService.recordHabibiQuery(userText, 'General Deen', latencyMs);

      // 4. Add Aliyah's response
      const assistantMsg: Message = {
        id: `msg_model_${Date.now()}`,
        role: 'model',
        content: assistantText,
        timestamp: new Date().toISOString()
      };

      if (isLocalUser) {
        const keyMsgs = `sanctuary_ai_msgs_${currentConvId}`;
        const rawMsgs = localStorage.getItem(keyMsgs);
        const existingMsgs = rawMsgs ? JSON.parse(rawMsgs) : [];
        const updatedMsgs = [...existingMsgs, assistantMsg];
        localStorage.setItem(keyMsgs, JSON.stringify(updatedMsgs));
        setMessages(updatedMsgs);
      } else {
        const msgRef = collection(db, `ai_conversations/${currentConvId}/messages`);
        await addDoc(msgRef, {
          role: 'model',
          content: assistantText,
          timestamp: serverTimestamp()
        });
      }

      addHasanat(25);

      // Voice response handling
      if (voiceEnabled || isFromTalkMode || isCallActive) {
        speakText(assistantText, () => {
          // If in Continuous Auto-Talk mode, restart microphone automatically!
          if ((isFromTalkMode || isCallActive) && autoListenContinuous) {
            setTimeout(() => {
              startTalkListening();
            }, 400);
          }
        });
      }

    } catch (error: any) {
      console.warn("Aliyah Conversation notice:", error);
      const fallbackMsg: Message = {
        id: `msg_info_${Date.now()}`,
        role: 'model',
        content: `I heard you, but had a brief connection hiccup! Could you tell me that again? I'm right here listening.`,
        timestamp: new Date().toISOString()
      };

      if (isLocalUser) {
        const keyMsgs = `sanctuary_ai_msgs_${activeConvId || 'error'}`;
        const rawMsgs = localStorage.getItem(keyMsgs);
        const existingMsgs = rawMsgs ? JSON.parse(rawMsgs) : [];
        const updatedMsgs = [...existingMsgs, fallbackMsg];
        localStorage.setItem(keyMsgs, JSON.stringify(updatedMsgs));
        setMessages(updatedMsgs);
      } else {
        setMessages(prev => [...prev, fallbackMsg]);
      }
    } finally {
      setIsLoading(false);
      setLiveTranscript('');
    }
  };

  const handleSend = () => {
    if (!input.trim() && attachments.length === 0) return;
    const text = input.trim();
    const atts = [...attachments];
    setInput('');
    if (companionTextareaRef.current) {
      companionTextareaRef.current.style.height = 'auto';
    }
    setAttachments([]);
    sendToAliyah(text, atts, false);
  };

  const handleTalkSend = (spokenText: string) => {
    stopTalkListening();
    sendToAliyah(spokenText, [], true);
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const startNewChat = () => {
    stopSpeech();
    setActiveConvId(null);
    setMessages([]);
    setInput('');
    setLiveTranscript('');
  };

  const deleteConversation = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm("Delete this conversation with Aliyah?")) return;
    
    try {
      if (activeConvId === id) {
        setActiveConvId(null);
        setMessages([]);
      }
      
      if (currentUser && (currentUser.uid.startsWith('local_') || currentUser.uid.startsWith('rest_'))) {
        const keyConvs = `sanctuary_ai_convs_${currentUser.uid}`;
        const existingConvs = localStorage.getItem(keyConvs);
        if (existingConvs) {
          const parsed = JSON.parse(existingConvs);
          const updated = parsed.filter((c: any) => c.id !== id);
          localStorage.setItem(keyConvs, JSON.stringify(updated));
          setConversations(updated);
        }
        localStorage.removeItem(`sanctuary_ai_msgs_${id}`);
      } else {
        const msgs = await getDocs(collection(db, `ai_conversations/${id}/messages`));
        for (const m of msgs.docs) {
          await deleteDoc(m.ref);
        }
        await deleteDoc(doc(db, 'ai_conversations', id));
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `ai_conversations/${id}`);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    files.forEach(file => {
      const reader = new FileReader();
      reader.onload = (event) => {
        const base64 = event.target?.result as string;
        const type: 'image' | 'file' = file.type.startsWith('image/') ? 'image' : 'file';
        
        setAttachments(prev => [...prev, {
          id: Math.random().toString(36).substr(2, 9),
          type,
          name: file.name,
          url: URL.createObjectURL(file),
          base64,
          mimeType: file.type
        }]);
      };
      reader.readAsDataURL(file);
    });
  };

  return (
    <div className="flex h-[calc(100dvh-132px)] sm:h-[calc(100vh-140px)] min-h-[460px] md:h-[700px] max-w-6xl mx-auto relative">
      
      {/* Sidebar - ChatGPT Style Past Conversations Drawer */}
      <AnimatePresence mode="wait">
        {showSidebar && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowSidebar(false)}
              className="fixed inset-0 bg-black/70 backdrop-blur-sm z-40 lg:hidden"
            />
            
            <motion.aside 
              initial={{ x: -260, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -260, opacity: 0 }}
              transition={{ type: 'spring', damping: 28, stiffness: 260 }}
              className="fixed lg:relative inset-y-0 left-0 w-[260px] bg-[#0a0f18] border-r border-white/10 flex flex-col z-50 lg:z-auto overflow-hidden"
            >
              <div className="p-3 border-b border-white/10 flex items-center justify-between gap-2">
                <button 
                  onClick={() => {
                    startNewChat();
                    setActiveTab('chat');
                    if (window.innerWidth < 1024) setShowSidebar(false);
                  }}
                  className="flex-1 min-h-[40px] flex items-center justify-center gap-2 px-3 py-2 bg-white/10 hover:bg-white/15 text-white rounded-xl font-semibold text-xs transition-all cursor-pointer"
                >
                  <Plus size={15} />
                  <span>New chat</span>
                </button>
                <button 
                  onClick={() => setShowSidebar(false)}
                  className="min-w-[40px] min-h-[40px] p-2 text-slate-400 hover:text-white rounded-xl hover:bg-white/5 flex items-center justify-center cursor-pointer"
                  title="Close history"
                >
                  <X size={17} />
                </button>
              </div>

              <div className="px-3 pt-3 pb-1">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Recent Chats</span>
              </div>

              <div className="flex-1 overflow-y-auto px-2 py-1.5 space-y-1 scrollbar-hide">
                {conversations.map(conv => (
                  <div
                    key={conv.id}
                    onClick={() => {
                      setActiveConvId(conv.id);
                      setActiveTab('chat');
                      if (window.innerWidth < 1024) setShowSidebar(false);
                    }}
                    role="button"
                    tabIndex={0}
                    className={`w-full group text-left px-3 py-2.5 rounded-xl flex items-center gap-2.5 transition-all cursor-pointer outline-none ${
                      activeConvId === conv.id 
                        ? 'bg-white/10 text-white font-semibold' 
                        : 'hover:bg-white/5 text-slate-300'
                    }`}
                  >
                    <MessageSquare size={14} className={activeConvId === conv.id ? 'text-emerald-400 shrink-0' : 'text-slate-500 shrink-0'} />
                    <span className="flex-1 text-xs truncate">{conv.title}</span>
                    <button 
                      onClick={(e) => deleteConversation(conv.id, e)}
                      className="opacity-70 lg:opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-rose-400 transition-all focus:opacity-100 outline-none shrink-0"
                      title="Delete conversation"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                ))}
                
                {conversations.length === 0 && (
                  <div className="text-center py-10 px-4">
                    <Sparkles size={22} className="mx-auto mb-2 text-emerald-400/50" />
                    <p className="text-xs text-slate-500">Your conversations with Aliyah will appear here.</p>
                  </div>
                )}
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main ChatGPT-Style Workspace (Open Container-Free Canvas) */}
      <div className="flex-1 min-w-0 flex flex-col relative overflow-hidden">
        
        {/* Clean Single-Row ChatGPT Header */}
        <header className="h-13 sm:h-14 px-2.5 sm:px-4 border-b border-white/10 flex items-center justify-between gap-2 shrink-0 z-30">
          <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0">
            <button 
              onClick={() => setShowSidebar(prev => !prev)} 
              className="min-w-[40px] min-h-[40px] p-2 text-slate-300 hover:text-white transition-colors cursor-pointer rounded-xl hover:bg-white/5 flex items-center justify-center shrink-0"
              title="Toggle chat history"
            >
              {showSidebar ? <PanelLeftClose size={19} /> : <PanelLeftOpen size={19} />}
            </button>

            <div className="flex items-center gap-2 min-w-0">
              <div className="w-7 h-7 rounded-full bg-emerald-500/15 border border-emerald-400/40 flex items-center justify-center text-emerald-300 shrink-0">
                <Sparkles size={14} />
              </div>
              <h2 className="text-sm sm:text-base font-bold text-white tracking-tight truncate">
                Aliyah
              </h2>
            </div>
          </div>

          {/* Compact Mode Switcher + New Chat & Audio */}
          <div className="flex items-center gap-1.5 shrink-0">
            <div className="flex items-center bg-black/40 rounded-xl p-0.5 border border-white/10">
              <button 
                onClick={() => setActiveTab('chat')}
                className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer flex items-center gap-1 ${
                  activeTab === 'chat' ? 'bg-white text-black shadow-sm' : 'text-slate-300 hover:text-white'
                }`}
              >
                <MessageSquare size={12} />
                <span>Chat</span>
              </button>
              <button 
                onClick={() => setActiveTab('talk')}
                className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer flex items-center gap-1 ${
                  activeTab === 'talk' ? 'bg-white text-black shadow-sm' : 'text-slate-300 hover:text-white'
                }`}
              >
                <Radio size={12} />
                <span>Voice</span>
              </button>
              <button 
                onClick={() => setActiveTab('gratitude')}
                className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer flex items-center gap-1 ${
                  activeTab === 'gratitude' ? 'bg-white text-black shadow-sm' : 'text-slate-300 hover:text-white'
                }`}
              >
                <Heart size={12} className={activeTab === 'gratitude' ? 'fill-black' : ''} />
                <span className="hidden xs:inline sm:inline">Shukr</span>
              </button>
            </div>

            <button
              onClick={() => {
                startNewChat();
                setActiveTab('chat');
              }}
              className="min-w-[38px] min-h-[38px] p-2 rounded-xl text-slate-300 hover:text-white hover:bg-white/5 border border-white/10 transition-colors cursor-pointer flex items-center justify-center"
              title="New Chat"
            >
              <Plus size={16} />
            </button>

            <button 
              onClick={() => {
                if (voiceEnabled && isSpeaking) stopSpeech();
                setVoiceEnabled(!voiceEnabled);
              }}
              className={`min-w-[38px] min-h-[38px] p-2 rounded-xl transition-all border cursor-pointer flex items-center justify-center ${
                voiceEnabled ? 'text-emerald-300 bg-emerald-500/15 border-emerald-500/30' : 'text-slate-400 border-white/10 hover:bg-white/5'
              }`}
              title={voiceEnabled ? "Voice Output On" : "Voice Output Muted"}
            >
              {voiceEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
            </button>
          </div>
        </header>

        {/* TAB 1: CHATGPT-STYLE CHAT WORKSPACE */}
        {activeTab === 'chat' && (
          <>
            {/* Scrollable Messages Area */}
            <div 
              ref={scrollRef}
              className="flex-1 min-h-0 overflow-y-auto px-3 sm:px-6 py-4 sm:py-6 space-y-5 scrollbar-hide"
            >
              {messages.length === 0 && (
                <div className="min-h-full flex flex-col items-center justify-center text-center max-w-xl mx-auto space-y-5 py-4">
                  <div className="space-y-2">
                    <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 border border-emerald-400/30 flex items-center justify-center mx-auto text-emerald-300">
                      <Sparkles size={24} />
                    </div>
                    <h3 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                      What can I help with?
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-400 max-w-sm mx-auto leading-relaxed">
                      Talk naturally with Aliyah about everyday life, questions, stories, or reflections.
                    </p>
                  </div>

                  {/* Open Starter Prompt Links (Container-Free) */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1 w-full">
                    {CONVERSATION_STARTERS.slice(0, 4).map((s, idx) => (
                      <button
                        key={idx}
                        onClick={() => sendToAliyah(s.prompt, [], false)}
                        className="py-3 px-1 border-b border-white/10 hover:border-emerald-400/50 text-left transition-colors cursor-pointer group"
                      >
                        <span className="text-[10px] font-bold text-emerald-400 block">{s.topic}</span>
                        <span className="text-xs font-medium text-slate-200 group-hover:text-white line-clamp-1">{s.title}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Message Thread */}
              <div className="max-w-3xl mx-auto space-y-5">
                <AnimatePresence initial={false}>
                  {messages.map((m, idx) => {
                    const isUser = m.role === 'user';
                    return (
                      <motion.div
                        key={m.id || idx}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`flex w-full ${isUser ? 'justify-end' : 'justify-start'}`}
                      >
                        {isUser ? (
                          <div className="max-w-[85%] sm:max-w-[75%] space-y-1.5 flex flex-col items-end">
                            <div className="px-4 py-2.5 rounded-3xl rounded-tr-md bg-[#243044] text-white text-sm leading-relaxed border border-white/10 shadow-sm">
                              {m.attachments && m.attachments.length > 0 && (
                                <div className="flex flex-wrap gap-2 mb-2">
                                  {m.attachments.map(a => (
                                    <div key={a.id}>
                                      {a.type === 'image' ? (
                                        <img src={a.url} alt={a.name} className="w-32 h-32 object-cover rounded-xl border border-white/10" />
                                      ) : (
                                        <div className="bg-black/30 px-2.5 py-1.5 rounded-lg flex items-center gap-1.5 border border-white/10">
                                          <FileText size={13} className="text-emerald-400" />
                                          <span className="text-[11px] font-medium truncate max-w-[120px]">{a.name}</span>
                                        </div>
                                      )}
                                    </div>
                                  ))}
                                </div>
                              )}
                              <div className="markdown-body prose prose-invert prose-sm max-w-none prose-p:my-0">
                                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                  {m.content}
                                </ReactMarkdown>
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div className="flex items-start gap-2.5 sm:gap-3.5 max-w-full w-full">
                            <div className="w-7 h-7 rounded-full bg-emerald-500/15 border border-emerald-400/35 flex items-center justify-center shrink-0 mt-0.5 text-emerald-300">
                              <Sparkles size={13} />
                            </div>
                            <div className="flex-1 min-w-0 space-y-1.5">
                              <div className="markdown-body prose prose-invert prose-sm max-w-none text-slate-100 prose-p:leading-relaxed prose-headings:text-white prose-strong:text-emerald-300">
                                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                  {m.content}
                                </ReactMarkdown>
                              </div>
                              <div className="flex items-center gap-1 pt-0.5">
                                <button
                                  onClick={() => speakText(m.content)}
                                  className="min-w-[32px] min-h-[32px] p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-colors cursor-pointer flex items-center justify-center"
                                  title="Read aloud"
                                >
                                  <Volume2 size={14} />
                                </button>
                                <button
                                  onClick={() => copyToClipboard(m.content, m.id || String(idx))}
                                  className="min-w-[32px] min-h-[32px] p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-colors cursor-pointer flex items-center justify-center"
                                  title="Copy response"
                                >
                                  {copiedId === (m.id || String(idx)) ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
                                </button>
                              </div>
                            </div>
                          </div>
                        )}
                      </motion.div>
                    );
                  })}
                </AnimatePresence>

                {isLoading && (
                  <div className="flex items-start gap-3">
                    <div className="w-7 h-7 rounded-full bg-emerald-500/15 border border-emerald-400/35 flex items-center justify-center shrink-0 text-emerald-300">
                      <Sparkles size={13} />
                    </div>
                    <div className="px-3.5 py-2.5 rounded-2xl bg-white/5 border border-white/10 flex items-center gap-1.5">
                      <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full opacity-90" />
                      <div className="w-1.5 h-1.5 bg-emerald-400/70 rounded-full" />
                      <div className="w-1.5 h-1.5 bg-emerald-400/40 rounded-full" />
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Bottom ChatGPT Composer */}
            <div className="px-2.5 sm:px-6 pb-2.5 sm:pb-4 pt-2 border-t border-white/10 shrink-0">
              <div className="max-w-3xl mx-auto space-y-2">
                <AnimatePresence>
                  {attachments.length > 0 && (
                    <motion.div 
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 8 }}
                      className="flex flex-wrap gap-2 p-2.5 bg-[#1b2332] border border-white/10 rounded-2xl"
                    >
                      {attachments.map(a => (
                        <div key={a.id} className="relative">
                          <div className="h-10 px-2.5 bg-black/30 rounded-lg flex items-center gap-2 border border-white/10 text-xs">
                            {a.type === 'image' ? <img src={a.url} alt="" className="w-6 h-6 object-cover rounded" /> : <FileText size={13} className="text-emerald-400" />}
                            <span className="text-[11px] font-medium max-w-[90px] truncate text-slate-200">{a.name}</span>
                          </div>
                          <button 
                            onClick={() => setAttachments(prev => prev.filter(x => x.id !== a.id))}
                            className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-rose-500 text-white rounded-full flex items-center justify-center cursor-pointer"
                          >
                            <X size={9} />
                          </button>
                        </div>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="rounded-[1.75rem] bg-[#1b2332] border border-white/15 focus-within:border-emerald-400/50 px-2 py-1.5 flex items-end gap-1 shadow-xl transition-colors">
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    onChange={handleFileSelect} 
                    className="hidden" 
                    multiple 
                    accept="image/*,application/pdf,text/plain"
                  />

                  <button 
                    onClick={() => fileInputRef.current?.click()}
                    className="min-w-[40px] min-h-[40px] p-2 text-slate-300 hover:text-white hover:bg-white/10 rounded-full transition-colors cursor-pointer flex items-center justify-center shrink-0"
                    title="Attach image or file"
                  >
                    <Paperclip size={18} />
                  </button>

                  <textarea 
                    ref={companionTextareaRef}
                    rows={1}
                    value={input}
                    onChange={(e) => {
                      setInput(e.target.value);
                      e.target.style.height = 'auto';
                      e.target.style.height = Math.min(e.target.scrollHeight, 140) + 'px';
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleSend();
                      }
                    }}
                    placeholder="Message Aliyah..." 
                    className="flex-1 min-w-0 bg-transparent border-none outline-none px-1.5 py-2.5 text-slate-100 placeholder:text-slate-400 text-sm resize-none overflow-y-auto max-h-36 leading-snug"
                  />

                  <button 
                    onClick={toggleListening}
                    className={`min-w-[40px] min-h-[40px] p-2 rounded-full transition-all cursor-pointer flex items-center justify-center shrink-0 ${
                      isListening 
                        ? 'bg-rose-500/20 text-rose-400 ring-1 ring-rose-500/40' 
                        : 'text-slate-300 hover:text-white hover:bg-white/10'
                    }`}
                    title={isListening ? "Stop dictation" : "Dictate"}
                  >
                    <Mic size={18} />
                  </button>

                  <button 
                    onClick={() => setActiveTab('talk')}
                    className="hidden sm:flex min-w-[40px] min-h-[40px] p-2 rounded-full text-slate-300 hover:text-emerald-300 hover:bg-white/10 transition-colors cursor-pointer items-center justify-center shrink-0"
                    title="Voice mode"
                  >
                    <Radio size={17} />
                  </button>

                  <button 
                    onClick={handleSend}
                    disabled={isLoading || (!input.trim() && attachments.length === 0)}
                    className="w-10 h-10 rounded-full bg-white text-black hover:bg-slate-200 disabled:bg-white/15 disabled:text-slate-500 flex items-center justify-center transition-all cursor-pointer shrink-0 shadow"
                    title="Send message"
                  >
                    <Send size={16} />
                  </button>
                </div>
              </div>
            </div>
          </>
        )}

        {/* TAB 2: VOICE CALL MODE */}
        {activeTab === 'talk' && (
          <div className="flex-1 min-h-0 flex flex-col justify-between p-4 sm:p-6 overflow-y-auto scrollbar-hide">
            <div className="max-w-lg mx-auto w-full text-center">
              <span className="text-[11px] font-bold uppercase tracking-widest text-emerald-400">
                {isListening ? 'Listening...' : isSpeaking ? 'Speaking...' : isLoading ? 'Thinking...' : 'Tap the orb to speak with Aliyah'}
              </span>
            </div>

            <div className="my-auto py-4 flex flex-col items-center justify-center max-w-md mx-auto w-full text-center space-y-5">
              <div className="relative flex items-center justify-center">
                <motion.div 
                  animate={{ 
                    scale: isSpeaking || isListening ? [1, 1.15, 1] : 1,
                    opacity: isSpeaking || isListening ? [0.25, 0.5, 0.25] : 0.15
                  }}
                  transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
                  className="absolute w-40 h-40 sm:w-48 sm:h-48 rounded-full bg-emerald-400 blur-3xl pointer-events-none"
                />

                <motion.button
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => {
                    if (isListening) {
                      stopTalkListening();
                    } else if (isSpeaking) {
                      stopSpeech();
                    } else {
                      startTalkListening();
                    }
                  }}
                  className={`w-28 h-28 sm:w-32 sm:h-32 rounded-full flex flex-col items-center justify-center transition-all shadow-2xl relative border-2 cursor-pointer ${
                    isListening 
                      ? 'bg-rose-500/20 border-rose-500 text-rose-400 ring-8 ring-rose-500/15'
                      : isSpeaking 
                      ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300 ring-8 ring-emerald-500/20'
                      : 'bg-white/5 border-white/15 hover:border-emerald-400/50 text-slate-200'
                  }`}
                >
                  {isListening ? (
                    <>
                      <Mic size={32} />
                      <span className="text-[10px] font-bold uppercase mt-1.5">Listening</span>
                    </>
                  ) : isSpeaking ? (
                    <>
                      <Volume2 size={32} />
                      <span className="text-[10px] font-bold uppercase mt-1.5">Speaking</span>
                    </>
                  ) : isLoading ? (
                    <>
                      <Loader2 size={32} className="animate-spin text-emerald-400" />
                      <span className="text-[10px] font-bold uppercase mt-1.5 text-emerald-400">Thinking</span>
                    </>
                  ) : (
                    <>
                      <Mic size={32} className="text-emerald-400" />
                      <span className="text-[10px] font-bold uppercase mt-1.5">Tap to Talk</span>
                    </>
                  )}
                </motion.button>
              </div>

              <div className="flex items-center justify-center gap-1.5 h-8">
                {audioWaveLevel.map((height, i) => (
                  <motion.div
                    key={i}
                    animate={{ height: `${height}px` }}
                    transition={{ duration: 0.15 }}
                    className={`w-1.5 rounded-full ${
                      isListening ? 'bg-rose-400' : isSpeaking ? 'bg-emerald-400' : 'bg-slate-600'
                    }`}
                  />
                ))}
              </div>

              <div className="w-full min-h-[60px] flex items-center justify-center py-3 border-y border-white/10 text-center">
                {liveTranscript ? (
                  <p className="text-xs sm:text-sm text-slate-200 italic font-medium">
                    "{liveTranscript}"
                  </p>
                ) : messages.length > 0 ? (
                  <p className="text-xs sm:text-sm text-slate-300 line-clamp-2">
                    "{messages[messages.length - 1].content.slice(0, 140)}"
                  </p>
                ) : (
                  <p className="text-xs text-slate-400">
                    Start speaking freely about anything on your mind.
                  </p>
                )}
              </div>

              <button
                onClick={() => setAutoListenContinuous(!autoListenContinuous)}
                className="flex items-center gap-2.5 bg-white/5 px-4 py-2 rounded-full border border-white/10 cursor-pointer"
              >
                <span className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                  autoListenContinuous ? 'bg-emerald-400 border-emerald-400' : 'border-slate-500'
                }`}>
                  {autoListenContinuous && <Check size={10} className="text-black" />}
                </span>
                <span className="text-xs font-medium text-slate-300">Hands-free continuous reply</span>
              </button>
            </div>

            <div className="flex justify-center pt-2">
              <button
                onClick={() => setActiveTab('chat')}
                className="min-h-[40px] px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-slate-200 flex items-center gap-1.5 cursor-pointer"
              >
                <MessageSquare size={14} />
                <span>Switch to Text Chat</span>
              </button>
            </div>
          </div>
        )}

        {/* TAB 3: GRATITUDE JOURNAL */}
        {activeTab === 'gratitude' && (
          <div className="flex-1 min-h-0 overflow-y-auto">
            <GratitudeJournal 
              currentUser={currentUser}
              addHasanat={addHasanat}
              speakText={speakText}
            />
          </div>
        )}

      </div>
    </div>
  );
}
