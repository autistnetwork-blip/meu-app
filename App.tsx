import React, { useState, useRef, useEffect } from 'react';
import { ViewState, User, Post, Notification, AdItem, AdRequest, ChatMessage, CallSession } from './types';
import { PostCard } from './components/PostCard';
import { CreatePost } from './components/CreatePost';
import { ChatAssistant } from './components/ChatAssistant';
import { Search, Bell, Menu, Home, MessageCircle, Scale, Megaphone, AlertTriangle, X, MapPin, Video, Image as ImageIcon, Send, Calendar, CheckCircle, Puzzle, User as UserIcon, Lock, Mail, ChevronRight, LogIn, Settings, Shield, DollarSign, Trash2, Camera, CreditCard, QrCode, Phone, Smartphone, Users, Plus, Award, ChevronLeft, PhoneCall, UserPlus, Info, BookOpen, Heart, Clock, Car, GraduationCap, Stethoscope, HandCoins, Play, PlayCircle, Paperclip, Mic, Upload, Crop, Maximize, Move, Copy, Loader2, Save, Key, LifeBuoy, Eye, EyeOff, MonitorPlay, Check, LayoutGrid, Receipt, PenTool, ImagePlus, MoreVertical, PhoneOff, MicOff, FileText, Briefcase, Accessibility } from 'lucide-react';
import { Button } from './components/Button';
// Importação do serviço de segurança da IA
import { checkContentSafety } from './services/geminiService';

// --- SECURITY UTILS ---
const sanitizeInput = (input: string): string => {
  if (!input) return '';
  return input
    .replace(/<script\b[^>]*>([\s\S]*?)<\/script>/gim, "")
    .replace(/javascript:/gim, "")
    .replace(/on\w+=/gim, "")
    .replace(/[<>]/g, ""); // Extra protection against injection
};

const validateEmail = (email: string): boolean => {
  const re = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,6}$/;
  return re.test(email);
};

const validatePhone = (phone: string): boolean => {
  const re = /^\d{10,15}$/;
  return re.test(phone.replace(/\D/g, ''));
};

const validateStrongPassword = (password: string): boolean => {
  return password.length >= 6 && /[0-9!@#$%^&*]/.test(password);
};

// Funçao de Hashing SHA-256 para senhas (Segurança)
const hashString = async (str: string): Promise<string> => {
  // Fallback se crypto.subtle não estiver disponível (ex: HTTP não seguro)
  if (!window.crypto || !window.crypto.subtle) {
    console.warn("Ambiente não seguro detectado. Usando codificação básica para evitar falha.");
    return btoa(str); // Base64 simples como fallback para evitar crash
  }
  
  try {
    const msgBuffer = new TextEncoder().encode(str);
    const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  } catch (e) {
    console.error("Erro no hashing:", e);
    return btoa(str);
  }
};

// --- CONSTANTS ---
const PIX_PAYLOAD = "00020101021226810014BR.GOV.BCB.PIX0136f1ceb0c3-8e57-4c38-8d7a-93809c306cb20219Pagamento ejb141618520400005303986540510.005802BR5919ELTON ROQUE BATISTA6009ARACOIABA62290525QRCC041gc1htWFRRjaj8ItESQ6304AFF9";
const PIX_PLAN_35 = "00020126700014br.gov.bcb.pix01360cf9b262-2b09-4bcd-ba13-21c03fd4a75f0208Anuncio 520400005303986540535.005802BR5919Elton Roque Batista6009Aracoiaba62290525SU202512102354443944731226304940D";
const PIX_PLAN_45 = "00020126700014br.gov.bcb.pix01360cf9b262-2b09-4bcd-ba13-21c03fd4a75f0208Anuncio 520400005303986540545.005802BR5919ELTON ROQUE BATISTA6009ARACOIABA62290525QRCCOVwupSXZdVm6eAbINL1KB6304A359";
const PIX_PLAN_65 = "00020101021226810014BR.GOV.BCB.PIX0136f1ceb0c3-8e57-4c38-8d7a-93809c306cb20219Pagamento ejb141618520400005303986540565.005802BR5919ELTON ROQUE BATISTA6009ARACOIABA62290525QRCCBRkBEVxIoWCwuNrybbmzE63045574";
const PIX_PLAN_80 = "00020101021226810014BR.GOV.BCB.PIX0136f1ceb0c3-8e57-4c38-8d7a-93809c306cb20219Pagamento ejb141618520400005303986540580.005802BR5919ELTON ROQUE BATISTA6009ARACOIABA62290525QRCCG8xl3ztSlm7YuQc3SrkP46304E8CA";

const STORAGE_KEY = 'TEA_APP_SESSION_V1';
const DB_KEY = 'TEA_USERS_DB';
const ADS_DB_KEY = 'TEA_ADS_DB'; 
const AD_REQUESTS_DB_KEY = 'TEA_AD_REQUESTS_DB';
const ADM_PIN = '#e041824@_';

// --- MOCK DATA ---
const CURRENT_USER: User = {
  id: 'u1',
  name: 'Usuário',
  avatar: 'https://cdn-icons-png.flaticon.com/512/847/847969.png',
  role: 'Familiar',
  city: '',
  state: '',
  email: '',
  phone: '',
  isVerified: false,
  postsCount: 0,
  followers: 0,
  following: 0,
  likes: 0,
  shares: 0,
  pixKey: '',
  security: { threeFactorEnabled: false },
  blockedUsers: []
};

// Dados Limpos conforme solicitado
const SYSTEM_USER: User = {
  id: 'sys',
  name: 'Conexão TEA',
  avatar: 'https://cdn-icons-png.flaticon.com/512/4712/4712035.png', 
  role: 'Profissional',
  isVerified: true
};

const MOCK_CHAT_USERS: User[] = [
    { id: 'u2', name: 'Maria Silva', avatar: 'https://cdn-icons-png.flaticon.com/512/4140/4140048.png', role: 'Familiar', isVerified: false },
    { id: 'u3', name: 'Dr. João', avatar: 'https://cdn-icons-png.flaticon.com/512/3774/3774299.png', role: 'Profissional', isVerified: true },
    { id: 'u4', name: 'Pedro Santos', avatar: 'https://cdn-icons-png.flaticon.com/512/3006/3006876.png', role: 'Autista', isVerified: false },
];

const AUTOMATIC_INFO_POSTS: Post[] = []; // Array limpo

const INITIAL_POSTS: Post[] = []; // Array limpo

const INITIAL_ADS: AdItem[] = []; // Array limpo

const INITIAL_GROUPS = [
  { id: 'g1', name: 'Mães Atípicas Unidas', desc: 'Grupo de apoio para mães.', members: 1240, joined: false },
  { id: 'g2', name: 'Dicas de Terapia Ocupacional', desc: 'Troca de experiências sobre TO.', members: 850, joined: true },
  { id: 'g3', name: 'Adultos no Espectro', desc: 'Comunidade para autistas adultos.', members: 560, joined: false },
];

export default function App() {
  // --- STATES ---
  const [showSplash, setShowSplash] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register' | 'recover'>('login');
  const [showLoginPass, setShowLoginPass] = useState(false);
  
  // Auth States
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [loginPass, setLoginPass] = useState('');
  
  // Register States
  const [regMethod, setRegMethod] = useState<'email' | 'phone'>('email');
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regPass, setRegPass] = useState('');
  
  // SMS Verification States
  const [isPhoneVerified, setIsPhoneVerified] = useState(false);
  const [showVerificationInput, setShowVerificationInput] = useState(false);
  const [generatedCode, setGeneratedCode] = useState('');
  const [inputCode, setInputCode] = useState('');

  // Navigation & View
  const [view, setView] = useState<ViewState>(ViewState.FEED);
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showNotifications, setShowNotifications] = useState(false);
  const [viewingUser, setViewingUser] = useState<User | null>(null);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [isLoadingMorePosts, setIsLoadingMorePosts] = useState(false);
  
  // Online Users Simulation
  const [onlineUsers, setOnlineUsers] = useState(142);

  // Notifications - Limpo
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadMessages, setUnreadMessages] = useState(3); // Mock de mensagens não lidas
  
  // Modals & Features
  const [showAdModal, setShowAdModal] = useState(false);
  const [showDiaryModal, setShowDiaryModal] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [showVerifyModal, setShowVerifyModal] = useState(false);
  const [showCreateGroupModal, setShowCreateGroupModal] = useState(false);
  
  // Settings Sub-Modals
  const [settingsModalType, setSettingsModalType] = useState<'none' | 'profile' | 'security' | 'financial' | 'delete_account'>('none');
  const [tempUserData, setTempUserData] = useState<User>(CURRENT_USER);
  const [deleteReason, setDeleteReason] = useState('');

  // Security Change Password Flow
  const [securityCodeSent, setSecurityCodeSent] = useState(false);
  const [securityCodeInput, setSecurityCodeInput] = useState('');
  const [isPasswordChangeAllowed, setIsPasswordChangeAllowed] = useState(false);

  // Chat Features
  const [activeChatUser, setActiveChatUser] = useState<User | null>(null);
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatMedia, setChatMedia] = useState<{type: 'image' | 'video' | 'audio', url: string} | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [callSession, setCallSession] = useState<CallSession>({ isActive: false, type: 'audio', partner: null, status: 'ended' });
  
  // Create Group Form
  const [newGroupName, setNewGroupName] = useState('');
  const [newGroupDesc, setNewGroupDesc] = useState('');

  // Data
  const [adPlaylist, setAdPlaylist] = useState<AdItem[]>(INITIAL_ADS);
  const [adRequests, setAdRequests] = useState<AdRequest[]>([]);
  const [currentAdIndex, setCurrentAdIndex] = useState(0);
  
  const [posts, setPosts] = useState<Post[]>(INITIAL_POSTS);
  const [user, setUser] = useState<User>(CURRENT_USER);
  const [blockedUsers, setBlockedUsers] = useState<string[]>([]);
  const [followingList, setFollowingList] = useState<string[]>([]);
  const [groups, setGroups] = useState(INITIAL_GROUPS);

  // Rate Limiting Refs
  const lastActionTime = useRef<number>(0);

  // PUBLICITY USER STATE
  const [publicityUser, setPublicityUser] = useState<User>({
      id: 'publicity_sys',
      name: "Conexão TEA Publicidade",
      avatar: "https://cdn-icons-png.flaticon.com/512/1162/1162909.png",
      role: 'Profissional',
      isVerified: true
  });

  // ADM System States
  const [admPinInput, setAdmPinInput] = useState('');
  const [admFormClient, setAdmFormClient] = useState('');
  const [admFormDesc, setAdmFormDesc] = useState('');
  const [admFormNotes, setAdmFormNotes] = useState('');
  const [admMedia, setAdmMedia] = useState<{type: 'image' | 'video', url: string} | null>(null);
  
  // ADM Direct Post State
  const [admPostContent, setAdmPostContent] = useState('');
  const [admPostMedia, setAdmPostMedia] = useState<{type: 'image' | 'video', url: string} | null>(null);

  // Ad Request User Form States
  const [requestAdName, setRequestAdName] = useState('');
  const [requestAdDesc, setRequestAdDesc] = useState('');
  const [requestAdMedia, setRequestAdMedia] = useState<{type: 'image' | 'video', url: string} | null>(null);
  const [requestAdProof, setRequestAdProof] = useState<string | null>(null);
  const [requestAdStatus, setRequestAdStatus] = useState<'idle' | 'pending' | 'success'>('idle');

  // Forms
  const [diaryContent, setDiaryContent] = useState('');
  const [diaryFor, setDiaryFor] = useState('');
  const [reportType, setReportType] = useState('');
  const [reportCity, setReportCity] = useState(user.city || '');
  const [reportState, setReportState] = useState(user.state || '');
  const [reportDescription, setReportDescription] = useState('');
  const [draftMedia, setDraftMedia] = useState<{type: 'image' | 'video', url: string} | null>(null);

  // Security Flags
  const [securityScan, setSecurityScan] = useState(false);

  // Refs
  const admFileRef = useRef<HTMLInputElement>(null);
  const admPostFileRef = useRef<HTMLInputElement>(null);
  const admAvatarFileRef = useRef<HTMLInputElement>(null);
  const requestAdFileRef = useRef<HTMLInputElement>(null);
  const requestProofFileRef = useRef<HTMLInputElement>(null);
  const settingsAvatarInputRef = useRef<HTMLInputElement>(null);
  const diaryFileRef = useRef<HTMLInputElement>(null);
  const reportImageRef = useRef<HTMLInputElement>(null);
  const reportVideoRef = useRef<HTMLInputElement>(null);
  
  // Chat Refs
  const chatFileRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // --- EFFECTS ---
  useEffect(() => {
    const timer = setTimeout(() => setShowSplash(false), 4000);
    const savedSession = localStorage.getItem(STORAGE_KEY);
    if (savedSession) {
      try {
        const parsedUser = JSON.parse(savedSession);
        setUser(parsedUser);
        setIsAuthenticated(true);
      } catch (e) {
        console.error("Erro ao recuperar sessão", e);
      }
    }
    const savedAds = localStorage.getItem(ADS_DB_KEY);
    if (savedAds) {
        try {
            setAdPlaylist(JSON.parse(savedAds));
        } catch (e) {
            console.error("Erro ao carregar anúncios", e);
        }
    }
    const savedRequests = localStorage.getItem(AD_REQUESTS_DB_KEY);
    if (savedRequests) {
        try {
            setAdRequests(JSON.parse(savedRequests));
        } catch (e) {
             console.error("Erro ao carregar pedidos de anúncio", e);
        }
    }
    return () => clearTimeout(timer);
  }, []);

  // --- ONLINE USERS SIMULATION ---
  useEffect(() => {
    const interval = setInterval(() => {
      setOnlineUsers(prev => {
        const change = Math.floor(Math.random() * 7) - 3; // -3 to +3
        return Math.max(80, prev + change);
      });
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  // --- AUTO-LOGOUT SECURITY FEATURE ---
  useEffect(() => {
    let timeout: ReturnType<typeof setTimeout>;
    const resetTimer = () => {
      clearTimeout(timeout);
      if(isAuthenticated) {
          // Desloga após 15 minutos de inatividade para segurança
          timeout = setTimeout(() => {
              handleLogout();
              window.alert("Sessão expirada por inatividade. Por segurança, faça login novamente.");
          }, 15 * 60 * 1000); 
      }
    };

    window.addEventListener('mousemove', resetTimer);
    window.addEventListener('keypress', resetTimer);
    window.addEventListener('click', resetTimer);
    window.addEventListener('scroll', resetTimer);

    resetTimer(); // Init

    return () => {
      clearTimeout(timeout);
      window.removeEventListener('mousemove', resetTimer);
      window.removeEventListener('keypress', resetTimer);
      window.removeEventListener('click', resetTimer);
      window.removeEventListener('scroll', resetTimer);
    };
  }, [isAuthenticated]);

  // --- SECRET ADM ACCESS EFFECT ---
  useEffect(() => {
    if (searchQuery === 'foto_cache_2091.tmp') {
      if (user && user.email === 'rickbatista2014@gmail.com') {
        setView(ViewState.ADM_LOGIN);
        setSearchQuery(''); 
        setShowSearch(false);
      }
    }
  }, [searchQuery, user]);

  // --- AUTO-VERIFICATION EFFECT ---
  useEffect(() => {
    if (user.followers && user.followers >= 100000 && !user.isVerified) {
      setUser(prev => {
          const updated = { ...prev, isVerified: true };
          localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
          
          const dbUsersStr = localStorage.getItem(DB_KEY);
          if (dbUsersStr) {
              const dbUsers: any[] = JSON.parse(dbUsersStr);
              const index = dbUsers.findIndex((u: any) => u.id === prev.id);
              if (index !== -1) {
                  dbUsers[index] = { ...dbUsers[index], isVerified: true };
                  localStorage.setItem(DB_KEY, JSON.stringify(dbUsers));
              }
          }
          return updated;
      });
    }
  }, [user.followers, user.isVerified, user.id]);

  useEffect(() => {
    if (settingsModalType !== 'none') {
        setTempUserData({...user});
        setSecurityCodeSent(false);
        setSecurityCodeInput('');
        setIsPasswordChangeAllowed(false);
        setDeleteReason('');
    }
  }, [settingsModalType, user]);

  useEffect(() => {
     if (adPlaylist.length > 0) {
         localStorage.setItem(ADS_DB_KEY, JSON.stringify(adPlaylist));
     }
  }, [adPlaylist]);

  useEffect(() => {
     if (adRequests.length > 0 || adRequests.length === 0) { // Update even if empty
         localStorage.setItem(AD_REQUESTS_DB_KEY, JSON.stringify(adRequests));
     }
  }, [adRequests]);

  useEffect(() => {
    const handleScroll = () => {
      if (view !== ViewState.FEED || isLoadingMorePosts) return;
      if (window.innerHeight + window.scrollY >= document.body.offsetHeight - 100) {
        loadMorePosts();
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [view, isLoadingMorePosts, posts]);

  useEffect(() => {
      if(activeChatUser && messagesEndRef.current) {
          messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
      }
  }, [chatMessages, activeChatUser]);

  const loadMorePosts = () => {
    // Função mantida mas sem adicionar posts falsos automaticamente no scroll infinito para manter limpo
    setIsLoadingMorePosts(true);
    setTimeout(() => {
      setIsLoadingMorePosts(false);
    }, 1000);
  };

  useEffect(() => {
      if (adPlaylist.length === 0) return;
      const interval = setInterval(() => {
          setCurrentAdIndex(prev => {
              if (adPlaylist.length === 0) return 0;
              const nextIndex = (prev + 1) % adPlaylist.length;
              return nextIndex;
          });
      }, 30000); 
      return () => clearInterval(interval);
  }, [adPlaylist.length]);

  useEffect(() => {
    const adInterval = setInterval(() => {
      if (adPlaylist.length > 0) {
        const randomAd = adPlaylist[Math.floor(Math.random() * adPlaylist.length)];
        const adPost: Post = {
          id: `ad_${Date.now()}`,
          author: publicityUser, 
          content: randomAd.description || "Confira esta novidade dos nossos parceiros! 👇",
          image: randomAd.type === 'image' ? randomAd.url : undefined,
          video: randomAd.type === 'video' ? randomAd.url : undefined,
          type: 'ad',
          likes: 0,
          shares: 0,
          comments: [],
          timestamp: 'Patrocinado',
          tags: ['publicidade']
        };
        setPosts(prev => [adPost, ...prev]);
      }
    }, 10 * 60 * 1000); 
    return () => clearInterval(adInterval);
  }, [adPlaylist, publicityUser]);

  useEffect(() => {
      const interval = setInterval(() => {
          setAdPlaylist(prev => {
              const now = Date.now();
              return prev.filter(ad => ad.expiration > now);
          });
      }, 30000);
      return () => clearInterval(interval);
  }, []);

  useEffect(() => {
      if (adPlaylist.length > 0 && currentAdIndex >= adPlaylist.length) {
          setCurrentAdIndex(0);
      }
  }, [adPlaylist.length, currentAdIndex]);

  // --- HANDLERS ---
  const handleSendSms = () => {
    if (!validatePhone(regPhone)) {
        window.alert("Insira um número válido para enviar o SMS.");
        return;
    }
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    setGeneratedCode(code);
    window.alert(`[SIMULAÇÃO SMS]\nSeu código de verificação é: ${code}`);
    setShowVerificationInput(true);
  };

  const handleVerifyCode = () => {
      if (inputCode === generatedCode) {
          setIsPhoneVerified(true);
          setShowVerificationInput(false);
          window.alert("Telefone verificado com sucesso!");
      } else {
          window.alert("Código incorreto, tente novamente.");
          setInputCode('');
      }
  };

  // Login com Segurança (Hash de Senha)
  const handleLogin = async () => {
    const identifier = sanitizeInput(loginIdentifier);
    const isEmail = validateEmail(identifier);
    const isPhone = validatePhone(identifier);

    if (!isEmail && !isPhone) {
        window.alert("Por favor, insira um email ou telefone válido.");
        return;
    }
    if (!loginPass) {
        window.alert("Por favor, insira sua senha.");
        return;
    }
    
    const dbUsersStr = localStorage.getItem(DB_KEY);
    const dbUsers: (User & {password: string})[] = dbUsersStr ? JSON.parse(dbUsersStr) : [];
    
    const foundUser = dbUsers.find(u => 
        (isEmail && u.email === identifier) || 
        (isPhone && u.phone === identifier)
    );

    if (!foundUser) {
        window.alert("Usuário não cadastrado.");
        return;
    }

    // Hashing para comparação segura
    const hashedInput = await hashString(loginPass);

    if (foundUser.password !== hashedInput) {
        window.alert("Senha incorreta.");
        return;
    }
    setUser(foundUser);
    setIsAuthenticated(true);
    setSecurityScan(true);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(foundUser));
    setTimeout(() => setSecurityScan(false), 2000);
  };

  // Registro com Segurança (Hash de Senha)
  const handleRegister = async () => {
    const cleanName = sanitizeInput(regName);
    
    if (regMethod === 'email') {
        if (!validateEmail(regEmail)) {
            window.alert("Insira um email válido.");
            return;
        }
    } else {
        if (!validatePhone(regPhone)) {
            window.alert("Insira um telefone válido (apenas números, DDD + Número).");
            return;
        }
        if (!isPhoneVerified) {
            window.alert("Você precisa verificar seu número de telefone via SMS antes de continuar.");
            return;
        }
    }
    if (!validateStrongPassword(regPass)) {
        window.alert("Sua senha é fraca. Use letras, números e símbolos.");
        return;
    }
    
    if (cleanName) {
      const dbUsersStr = localStorage.getItem(DB_KEY);
      const dbUsers: (User & {password: string})[] = dbUsersStr ? JSON.parse(dbUsersStr) : [];

      const existing = dbUsers.find(u => 
        (regMethod === 'email' && u.email === regEmail) || 
        (regMethod === 'phone' && u.phone === regPhone)
      );

      if (existing) {
          window.alert("Usuário já cadastrado.");
          return;
      }

      // Hashing da senha antes de salvar
      const hashedPassword = await hashString(regPass);

      const defaultAvatar = 'https://cdn-icons-png.flaticon.com/512/847/847969.png';
      const newUser = {
          ...CURRENT_USER, 
          id: `u_${Date.now()}`,
          name: cleanName,
          avatar: defaultAvatar,
          email: regMethod === 'email' ? regEmail : '',
          phone: regMethod === 'phone' ? regPhone : '',
          password: hashedPassword, // Salva o hash, não o texto plano
          phoneVerified: regMethod === 'phone' ? true : false
      };
      dbUsers.push(newUser);
      localStorage.setItem(DB_KEY, JSON.stringify(dbUsers));
      setUser(newUser);
      setIsAuthenticated(true);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newUser));
    } else {
      window.alert("Preencha todos os campos corretamente.");
    }
  };

  const handleLogout = () => {
      localStorage.removeItem(STORAGE_KEY);
      setIsAuthenticated(false);
      setAuthMode('login');
      setLoginIdentifier('');
      setLoginPass('');
      setView(ViewState.FEED);
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      if (settingsModalType === 'profile') setTempUserData(prev => ({ ...prev, avatar: url }));
      else setUser(prev => ({ ...prev, avatar: url }));
    }
  };

  // Criação de Post com Moderação de Segurança via IA
  const handlePostCreated = async (content: string, image?: string, video?: string) => {
    // 1. Rate Limiting (Segurança contra spam)
    const now = Date.now();
    if (now - lastActionTime.current < 5000) {
        window.alert("Por favor, aguarde alguns segundos antes de postar novamente.");
        return;
    }
    lastActionTime.current = now;

    const cleanContent = sanitizeInput(content);
    if (!cleanContent && !image && !video) return;

    // 2. Moderação de Conteúdo via IA (Segurança contra toxicidade)
    if (cleanContent.length > 5) {
        try {
            // Notifica usuário que estamos verificando
            // (Na UX real, poderia ser um loading, aqui apenas fazemos a verificação)
            const safetyCheck = await checkContentSafety(cleanContent, 'post');
            
            if (!safetyCheck.safe) {
                window.alert(`Conteúdo bloqueado por segurança: ${safetyCheck.reason || 'Violação das diretrizes da comunidade.'}`);
                return; // Bloqueia o post
            }
        } catch (error) {
            console.error("Erro na verificação de segurança, permitindo com ressalvas.", error);
        }
    }

    const newPost: Post = {
      id: Date.now().toString(),
      author: user,
      content: cleanContent,
      image,
      video,
      likes: 0,
      shares: 0,
      comments: [],
      timestamp: 'Agora',
      tags: [],
      type: 'regular'
    };
    setPosts([newPost, ...posts]);
  };

  const handleAdmLogin = () => {
      if (admPinInput === ADM_PIN) {
          setView(ViewState.ADM_DASHBOARD);
          setAdmPinInput('');
      } else {
          window.alert("PIN Inválido!");
      }
  };

  const handleAdmMediaSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
        const type = file.type.startsWith('video') ? 'video' : 'image';
        setAdmMedia({ type, url: URL.createObjectURL(file) });
    }
  };

  // --- ADM: Gerenciamento do Perfil de Publicidade ---
  const handleAdmAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
          const url = URL.createObjectURL(file);
          setPublicityUser(prev => ({ ...prev, avatar: url }));
      }
  };

  const handleAdmPostMediaSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
          const type = file.type.startsWith('video') ? 'video' : 'image';
          setAdmPostMedia({ type, url: URL.createObjectURL(file) });
      }
  };

  const handleAdmDirectPost = () => {
      if (!admPostContent && !admPostMedia) {
          window.alert("Escreva algo ou adicione uma mídia.");
          return;
      }

      const newPost: Post = {
          id: `adm_post_${Date.now()}`,
          author: publicityUser,
          content: admPostContent,
          image: admPostMedia?.type === 'image' ? admPostMedia.url : undefined,
          video: admPostMedia?.type === 'video' ? admPostMedia.url : undefined,
          likes: 0,
          shares: 0,
          comments: [],
          timestamp: 'Agora',
          tags: ['oficial', 'comunicado'],
          type: 'regular'
      };

      setPosts(prev => [newPost, ...prev]);
      setAdmPostContent('');
      setAdmPostMedia(null);
      window.alert("Publicado no Feed com sucesso!");
  };

  const handleAdmPublish = () => {
      if (!admMedia) {
          window.alert("É necessário carregar uma imagem ou vídeo.");
          return;
      }
      if (!admFormClient) {
          window.alert("Nome do cliente é obrigatório.");
          return;
      }
      
      const newAd: AdItem = {
          id: `adm_${Date.now()}`,
          type: admMedia.type,
          url: admMedia.url,
          expiration: Date.now() + (30 * 24 * 60 * 60 * 1000), 
          clientName: admFormClient,
          description: admFormDesc,
          paymentNotes: admFormNotes
      };

      setAdPlaylist(prev => [newAd, ...prev]);
      setCurrentAdIndex(0);
      window.alert("Anúncio publicado com sucesso!");
      setAdmMedia(null);
      setAdmFormClient('');
      setAdmFormDesc('');
      setAdmFormNotes('');
  };

  const handleAdmDelete = (id: string) => {
      if (window.confirm("Tem certeza que deseja apagar este anúncio?")) {
          setAdPlaylist(prev => prev.filter(ad => ad.id !== id));
      }
  };

  // --- AD REQUEST HANDLERS (USER) ---
  const handleRequestAdMediaSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if(file) {
          const type = file.type.startsWith('video') ? 'video' : 'image';
          setRequestAdMedia({ type, url: URL.createObjectURL(file)});
      }
  };

  const handleRequestProofSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if(file) {
          setRequestAdProof(URL.createObjectURL(file));
      }
  };

  const handleSubmitAdRequest = () => {
      if (!requestAdName || !requestAdDesc || !requestAdMedia || !requestAdProof) {
          window.alert("Por favor, preencha todos os campos e envie o comprovante.");
          return;
      }
      
      const newRequest: AdRequest = {
          id: `req_${Date.now()}`,
          userId: user.id,
          userName: user.name,
          mediaType: requestAdMedia.type,
          mediaUrl: requestAdMedia.url,
          description: requestAdDesc,
          proofUrl: requestAdProof,
          status: 'pending',
          timestamp: Date.now()
      };

      setAdRequests(prev => [...prev, newRequest]);
      window.alert("Pedido enviado! Aguarde aprovação.");
      setView(ViewState.FEED);
      
      // Reset Form
      setRequestAdName('');
      setRequestAdDesc('');
      setRequestAdMedia(null);
      setRequestAdProof(null);
  };

  // --- AD REQUEST HANDLERS (ADM) ---
  const handleApproveRequest = (request: AdRequest) => {
      const newAd: AdItem = {
          id: `approved_${Date.now()}`,
          type: request.mediaType,
          url: request.mediaUrl,
          expiration: Date.now() + (30 * 24 * 60 * 60 * 1000), // 30 days default
          clientName: request.userName,
          description: request.description,
          paymentNotes: "Aprovado via Sistema de Pedidos"
      };
      
      setAdPlaylist(prev => [newAd, ...prev]);
      // Remove from requests
      setAdRequests(prev => prev.filter(r => r.id !== request.id));
      window.alert("Anúncio aprovado e publicado!");
  };

  const handleRejectRequest = (id: string) => {
      if(window.confirm("Rejeitar e apagar este pedido?")) {
          setAdRequests(prev => prev.filter(r => r.id !== id));
      }
  };

  const handleSOS = () => {
    if (window.confirm("Você quer acionar o botão de Pânico/SOS? Isso criará um alerta no feed.")) {
        const newPost: Post = {
          id: Date.now().toString(),
          author: user,
          content: "🚨 PEDIDO DE AJUDA / SOS 🚨\nPreciso de suporte imediato da comunidade.",
          type: 'regular',
          likes: 0,
          shares: 0,
          comments: [],
          timestamp: 'AGORA',
          tags: ['SOS', 'URGENTE']
        };
        setPosts([newPost, ...posts]);
        window.alert("Alerta enviado!");
    }
  };

  const handleDiarySubmit = () => {
    // Agora o foco é a foto, mas o texto é opcional.
    const cleanContent = sanitizeInput(diaryContent);
    if (!draftMedia) {
        window.alert("Por favor, selecione uma foto para o diário.");
        return;
    }
    
    // Lista de estilos de moldura disponíveis
    const frames = ['polaroid', 'rainbow', 'tape', 'cute', 'sketch'];
    const randomFrame = frames[Math.floor(Math.random() * frames.length)];

    const now = new Date();
    const newPost: Post = {
      id: Date.now().toString(),
      author: user,
      content: cleanContent, // Pode ser vazio se for só foto
      type: 'diary',
      diaryFor: diaryFor || user.name,
      diaryPage: (posts.filter(p => p.type === 'diary' && p.author.id === user.id).length) + 1,
      image: draftMedia?.type === 'image' ? draftMedia.url : undefined,
      diaryFrameStyle: randomFrame as any, // Define a moldura aleatória
      timestamp: `Escrito em: ${now.toLocaleDateString()}`,
      likes: 0,
      shares: 0,
      comments: [],
      tags: []
    };
    setPosts([newPost, ...posts]);
    setDraftMedia(null);
    setDiaryContent('');
    setShowDiaryModal(false);
  };

  const handleReportSubmit = () => {
    if (!reportDescription) return;
    const newPost: Post = {
      id: Date.now().toString(),
      author: user,
      content: `${reportType}\n\n${reportDescription}`,
      type: 'report',
      reportType: reportType,
      reportLocation: `${reportCity} - ${reportState}`,
      image: draftMedia?.type === 'image' ? draftMedia.url : undefined,
      video: draftMedia?.type === 'video' ? draftMedia.url : undefined,
      timestamp: 'Agora',
      likes: 0,
      shares: 0,
      comments: [],
      tags: []
    };
    setPosts([newPost, ...posts]);
    setDraftMedia(null);
    setReportDescription('');
    setShowReportModal(false);
    window.alert("Denúncia publicada.");
  };

  const handleMediaSelect = (e: React.ChangeEvent<HTMLInputElement>, type: 'image' | 'video') => {
    const file = e.target.files?.[0];
    if (file) setDraftMedia({ type, url: URL.createObjectURL(file) });
  };

  const handleComment = (postId: string, text: string) => {
    if(!text) return;
    
    // Rate Limit para comentários
    const now = Date.now();
    if (now - lastActionTime.current < 2000) {
        window.alert("Muito rápido! Aguarde um instante.");
        return;
    }
    lastActionTime.current = now;

    setPosts(prev => prev.map(post => {
      if (post.id === postId) {
        return {
          ...post,
          comments: [...post.comments, {
            id: Date.now().toString(),
            author: user,
            content: sanitizeInput(text), // Sanitize
            timestamp: 'Agora'
          }]
        };
      }
      return post;
    }));
  };

  const handleShare = (postId: string) => {
      const original = posts.find(p => p.id === postId);
      if(original) {
          const newPost: Post = {
            id: Date.now().toString(),
            author: user,
            content: "Compartilhou",
            type: 'shared',
            originalPost: original,
            likes: 0,
            shares: 0,
            comments: [],
            timestamp: 'Agora',
            tags: []
          };
          
          setPosts(prev => {
              // Incrementa o contador de compartilhamentos do post original
              const updatedPosts = prev.map(p => {
                  if (p.id === postId) {
                      return { ...p, shares: (p.shares || 0) + 1 };
                  }
                  return p;
              });
              return [newPost, ...updatedPosts];
          });
          
          window.alert("Compartilhado!");
      }
  };

  const handleSaveProfile = () => {
      const updatedUser = {...user, ...tempUserData};
      setUser(updatedUser);
      setSettingsModalType('none');
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedUser));
      const dbUsersStr = localStorage.getItem(DB_KEY);
      if (dbUsersStr) {
          const dbUsers: any[] = JSON.parse(dbUsersStr);
          const index = dbUsers.findIndex((u: any) => u.id === user.id);
          if (index !== -1) {
              dbUsers[index] = { ...dbUsers[index], ...tempUserData };
              localStorage.setItem(DB_KEY, JSON.stringify(dbUsers));
          }
      }
      window.alert("Dados atualizados!");
  };

  const handleSecurityCodeRequest = () => {
    setSecurityCodeSent(true);
    window.alert("Código enviado para seu email/SMS: 123456");
  };

  const handleVerifySecurityCode = () => {
    if(securityCodeInput === '123456') {
        setIsPasswordChangeAllowed(true);
        window.alert("Código validado. Você pode alterar sua senha agora.");
    } else {
        window.alert("Código incorreto.");
    }
  };

  const handleDeleteAccount = () => {
    if(!deleteReason) {
        window.alert("Por favor, selecione um motivo.");
        return;
    }
    if(window.confirm("Tem certeza que deseja excluir sua conta?")) {
        handleLogout();
        window.alert("Conta excluída.");
    }
  };

  const handleJoinGroup = (groupId: string) => {
    setGroups(prev => prev.map(g => {
        if (g.id === groupId) {
            const newJoined = !g.joined;
            return {
                ...g,
                joined: newJoined,
                members: newJoined ? g.members + 1 : g.members - 1
            };
        }
        return g;
    }));
  };

  const handleCreateGroup = () => {
      if(!newGroupName.trim() || !newGroupDesc.trim()) {
          window.alert("Por favor, preencha o nome e a descrição do grupo.");
          return;
      }
      const newGroup = {
          id: `g_${Date.now()}`,
          name: newGroupName,
          desc: newGroupDesc,
          members: 1,
          joined: true
      };
      setGroups(prev => [newGroup, ...prev]);
      setNewGroupName('');
      setNewGroupDesc('');
      setShowCreateGroupModal(false);
      window.alert("Grupo criado com sucesso!");
  };
  
  const handleViewProfile = (targetUser: User) => {
      setViewingUser(targetUser);
      setView(ViewState.PROFILE);
  };

  // --- CHAT FUNCTIONS ---
  const handleChatSelect = (selectedUser: User | null) => {
      setActiveChatUser(selectedUser);
      if (selectedUser) {
          // Carregar histórico simulado se necessário
          // Para o AI Assistant, a lógica é interna ao componente
      }
  };

  const handleSendChatMessage = () => {
      if(!chatInput.trim() && !chatMedia) return;

      const newMessage: ChatMessage = {
          id: Date.now().toString(),
          role: 'user',
          text: chatInput,
          mediaType: chatMedia?.type,
          mediaUrl: chatMedia?.url,
          timestamp: Date.now()
      };

      setChatMessages(prev => [...prev, newMessage]);
      setChatInput('');
      setChatMedia(null);

      // Simulação de resposta
      setTimeout(() => {
          const reply: ChatMessage = {
              id: (Date.now() + 1).toString(),
              role: 'friend',
              text: "Olá! Recebi sua mensagem. Como você está?",
              timestamp: Date.now() + 1000
          };
          setChatMessages(prev => [...prev, reply]);
      }, 2000);
  };

  const handleChatMediaSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
          const type = file.type.startsWith('video') ? 'video' : file.type.startsWith('audio') ? 'audio' : 'image';
          setChatMedia({ type, url: URL.createObjectURL(file) });
      }
  };

  const toggleRecording = () => {
      if (isRecording) {
          setIsRecording(false);
          // Simula o fim da gravação e anexa o áudio
          setChatMedia({ type: 'audio', url: 'mock_audio.mp3' }); // Em produção, usaria o blob real
      } else {
          setIsRecording(true);
      }
  };

  const startCall = (type: 'audio' | 'video') => {
      setCallSession({
          isActive: true,
          type,
          partner: activeChatUser,
          status: 'calling'
      });
      // Simula conexão após 2 segundos
      setTimeout(() => {
          setCallSession(prev => ({...prev, status: 'connected'}));
      }, 2500);
  };

  const endCall = () => {
      setCallSession(prev => ({...prev, status: 'ended', isActive: false}));
  };

  const currentAd = adPlaylist && adPlaylist.length > 0 ? adPlaylist[currentAdIndex] : null;

  if (showSplash) {
    return (
      <div className="fixed inset-0 z-50 bg-white flex flex-col items-center justify-center">
        <div className="scene-3d"><div className="cube-3d"><div className="cube-face face-front"><Puzzle size={40} className="text-white"/></div><div className="cube-face face-back"><Puzzle size={40} className="text-white"/></div><div className="cube-face face-right"><Puzzle size={40} className="text-white"/></div><div className="cube-face face-left"><Puzzle size={40} className="text-white"/></div><div className="cube-face face-top"><Puzzle size={40} className="text-white"/></div><div className="cube-face face-bottom"><Puzzle size={40} className="text-white"/></div></div></div>
        <h1 className="font-display font-black text-4xl text-tea-primary tracking-tight mb-2">Conexão TEA</h1>
      </div>
    );
  }

  if (!isAuthenticated) {
      return (
      <div className="fixed inset-0 z-40 bg-tea-light flex flex-col items-center justify-center p-6">
        <div className="w-full max-w-sm">
          <div className="text-center mb-8">
             <h1 className="font-display font-black text-3xl text-tea-primary mb-2">Conexão TEA</h1>
             <p className="text-gray-500 font-medium">Sua comunidade de apoio segura.</p>
          </div>
          <div className="bg-white p-8 rounded-3xl shadow-soft border-2 border-gray-100">
            {authMode === 'login' ? (
              <div className="space-y-4">
                <input type="text" placeholder="Email ou Telefone" className="w-full bg-gray-50 border-2 border-gray-200 rounded-xl px-4 py-4 font-black text-gray-900 text-lg outline-none focus:border-tea-primary" value={loginIdentifier} onChange={e => setLoginIdentifier(e.target.value)} />
                <div className="relative">
                  <input type={showLoginPass ? "text" : "password"} placeholder="Senha" className="w-full bg-gray-50 border-2 border-gray-200 rounded-xl px-4 py-4 font-black text-gray-900 text-lg outline-none focus:border-tea-primary pr-12" value={loginPass} onChange={e => setLoginPass(e.target.value)} />
                  <button type="button" onClick={() => setShowLoginPass(!showLoginPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 p-2">{showLoginPass ? <EyeOff size={24} /> : <Eye size={24} />}</button>
                </div>
                <Button onClick={handleLogin} className="w-full py-4 text-lg">ENTRAR</Button>
                <div className="flex justify-between mt-4">
                   <button className="text-sm font-bold text-gray-400" onClick={() => setAuthMode('recover')}>Esqueci a senha</button>
                   <button className="text-sm font-bold text-tea-primary" onClick={() => setAuthMode('register')}>Criar conta</button>
                </div>
              </div>
            ) : authMode === 'register' ? (
               <div className="space-y-4">
                  <div className="flex gap-2 p-1 bg-gray-100 rounded-xl mb-4">
                      <button onClick={() => { setRegMethod('email'); setShowVerificationInput(false); }} className={`flex-1 py-2 rounded-lg font-bold text-sm transition-all ${regMethod === 'email' ? 'bg-white shadow text-tea-primary' : 'text-gray-500'}`}>Email</button>
                      <button onClick={() => setRegMethod('phone')} className={`flex-1 py-2 rounded-lg font-bold text-sm transition-all ${regMethod === 'phone' ? 'bg-white shadow text-tea-primary' : 'text-gray-500'}`}>Telefone</button>
                  </div>
                  
                  <input type="text" placeholder="Nome Completo" className="w-full bg-gray-50 border-2 border-gray-100 rounded-xl px-4 py-3 font-bold outline-none" value={regName} onChange={e => setRegName(e.target.value)} />
                  
                  {regMethod === 'email' ? (
                      <input type="email" placeholder="Email" className="w-full bg-gray-50 border-2 border-gray-100 rounded-xl px-4 py-3 font-bold outline-none" value={regEmail} onChange={e => setRegEmail(e.target.value)} />
                  ) : (
                      <>
                        {!showVerificationInput ? (
                             <div className="flex gap-2">
                                <input type="tel" placeholder="Telefone (DDD + Núm)" className="flex-1 bg-gray-50 border-2 border-gray-100 rounded-xl px-4 py-3 font-bold outline-none" value={regPhone} onChange={e => setRegPhone(e.target.value)} />
                                <Button onClick={handleSendSms} className="w-auto px-4 text-xs">ENVIAR CÓDIGO</Button>
                             </div>
                        ) : (
                             <div className="space-y-2 bg-blue-50 p-3 rounded-xl border border-blue-200">
                                <p className="text-xs text-blue-800 font-bold mb-1">Código enviado para {regPhone}</p>
                                <div className="flex gap-2">
                                    <input 
                                        type="text" 
                                        placeholder="000000" 
                                        maxLength={6}
                                        className="flex-1 bg-white border-2 border-blue-300 rounded-xl px-4 py-3 font-black text-center text-lg tracking-widest outline-none" 
                                        value={inputCode} 
                                        onChange={e => setInputCode(e.target.value)} 
                                    />
                                    <Button onClick={handleVerifyCode} className="w-auto px-4 text-xs bg-blue-600 hover:bg-blue-700">VERIFICAR</Button>
                                </div>
                             </div>
                        )}
                        {isPhoneVerified && <div className="text-xs text-green-600 font-bold flex items-center gap-1"><Check size={12}/> Telefone Verificado</div>}
                      </>
                  )}
                  
                  <input type="password" placeholder="Senha" className="w-full bg-gray-50 border-2 border-gray-100 rounded-xl px-4 py-3 font-bold outline-none" value={regPass} onChange={e => setRegPass(e.target.value)} />
                  
                  <Button onClick={handleRegister} className="w-full py-4">CRIAR CONTA</Button>
                  <button className="w-full text-sm font-bold text-gray-400 mt-2" onClick={() => setAuthMode('login')}>Voltar</button>
               </div>
            ) : (
                <div className="space-y-4 text-center">
                    <h3 className="font-bold text-gray-800">Recuperar Senha</h3>
                    <input type="email" placeholder="Email" className="w-full bg-gray-50 border-2 border-gray-100 rounded-xl px-4 py-3 font-bold outline-none" />
                    <Button onClick={() => window.alert("Código enviado!")} className="w-full">ENVIAR</Button>
                    <button className="text-sm font-bold text-gray-400" onClick={() => setAuthMode('login')}>Cancelar</button>
                </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ... (Rest of the render logic remains identical, using the updated handlers)
  
  // --- NEW SCREEN: AD PLANS ---
  if (view === ViewState.AD_PLANS) {
    // ... (Keep existing code for AD_PLANS)
    return (
      <div className="min-h-screen bg-gray-50 font-sans pb-24">
        <header className="bg-white p-4 sticky top-0 z-40 flex items-center gap-3 shadow-sm border-b border-gray-100">
          <button onClick={() => setView(ViewState.FEED)}><ChevronLeft size={24} className="text-gray-600"/></button>
          <h1 className="font-black text-lg text-gray-800">Planos de Divulgação</h1>
        </header>
        <main className="p-4 max-w-lg mx-auto space-y-6">
          <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 text-center">
            <h2 className="font-black text-2xl text-tea-primary mb-4">Escolha seu Plano, role a página até o final.</h2>
            
            {/* PLANO 1 - 35 Reais */}
            <div className="bg-blue-50 p-6 rounded-3xl border border-blue-100 mb-6">
              <h3 className="text-lg font-black text-blue-600 mb-1">Destaque 1 Dia</h3>
              <p className="text-4xl font-black text-gray-900 mb-2">R$ 35,00</p>
              <p className="text-sm text-gray-600 font-bold mb-4">30 segundos de vídeo no Outdoor LED</p>
              <div className="flex items-center justify-center gap-2 text-green-600 text-xs font-bold bg-white py-2 rounded-full shadow-sm mb-4">
                <CheckCircle size={14}/> Rotação 24 Horas
              </div>
              
              <div className="bg-white p-4 rounded-xl border border-blue-200 inline-block mb-4">
                 <img src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${PIX_PLAN_35}`} alt="QR Code PIX" className="w-40 h-40"/>
              </div>
              <p className="text-[10px] text-gray-400 break-all font-mono bg-white p-2 rounded border border-gray-100 mb-4">
                {PIX_PLAN_35}
              </p>
              <button 
                onClick={() => { navigator.clipboard.writeText(PIX_PLAN_35); window.alert("Código PIX Copiado!"); }}
                className="text-blue-600 font-bold text-sm underline hover:text-blue-800"
              >
                Copiar Código PIX
              </button>
            </div>

            {/* PLANO 2 - 45 Reais */}
            <div className="bg-purple-50 p-6 rounded-3xl border border-purple-100 mb-6">
              <div className="inline-block bg-purple-200 text-purple-800 text-xs font-black px-2 py-0.5 rounded mb-2">MAIS POPULAR</div>
              <h3 className="text-lg font-black text-purple-600 mb-1">Destaque 2 Dias</h3>
              <p className="text-4xl font-black text-gray-900 mb-2">R$ 45,00</p>
              <p className="text-sm text-gray-600 font-bold mb-4">30 segundos de vídeo no Outdoor LED</p>
              <div className="flex items-center justify-center gap-2 text-green-600 text-xs font-bold bg-white py-2 rounded-full shadow-sm mb-4">
                <CheckCircle size={14}/> Rotação 48 Horas
              </div>
              
              <div className="bg-white p-4 rounded-xl border border-purple-200 inline-block mb-4">
                 <img src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${PIX_PLAN_45}`} alt="QR Code PIX" className="w-40 h-40"/>
              </div>
              <p className="text-[10px] text-gray-400 break-all font-mono bg-white p-2 rounded border border-gray-100 mb-4">
                {PIX_PLAN_45}
              </p>
              <button 
                onClick={() => { navigator.clipboard.writeText(PIX_PLAN_45); window.alert("Código PIX Copiado!"); }}
                className="text-purple-600 font-bold text-sm underline hover:text-purple-800"
              >
                Copiar Código PIX
              </button>
            </div>

            {/* PLANO 3 - 65 Reais */}
            <div className="bg-orange-50 p-6 rounded-3xl border border-orange-100 mb-6">
              <div className="inline-block bg-orange-200 text-orange-800 text-xs font-black px-2 py-0.5 rounded mb-2">MELHOR CUSTO-BENEFÍCIO</div>
              <h3 className="text-lg font-black text-orange-600 mb-1">Destaque 15 Dias</h3>
              <p className="text-4xl font-black text-gray-900 mb-2">R$ 65,00</p>
              <p className="text-sm text-gray-600 font-bold mb-4">30 segundos de vídeo no Outdoor LED</p>
              <div className="flex items-center justify-center gap-2 text-green-600 text-xs font-bold bg-white py-2 rounded-full shadow-sm mb-4">
                <CheckCircle size={14}/> Rotação 15 Dias
              </div>
              
              <div className="bg-white p-4 rounded-xl border border-orange-200 inline-block mb-4">
                 <img src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${PIX_PLAN_65}`} alt="QR Code PIX" className="w-40 h-40"/>
              </div>
              <p className="text-[10px] text-gray-400 break-all font-mono bg-white p-2 rounded border border-gray-100 mb-4">
                {PIX_PLAN_65}
              </p>
              <button 
                onClick={() => { navigator.clipboard.writeText(PIX_PLAN_65); window.alert("Código PIX Copiado!"); }}
                className="text-orange-600 font-bold text-sm underline hover:text-orange-800"
              >
                Copiar Código PIX
              </button>
            </div>

            {/* NOVO PLANO 4 - 80 Reais */}
            <div className="bg-teal-50 p-6 rounded-3xl border border-teal-100 mb-6">
              <div className="inline-block bg-teal-200 text-teal-800 text-xs font-black px-2 py-0.5 rounded mb-2">PREMIUM MENSAL</div>
              <h3 className="text-lg font-black text-teal-600 mb-1">Destaque 1 Mês</h3>
              <p className="text-4xl font-black text-gray-900 mb-2">R$ 80,00</p>
              <p className="text-sm text-gray-600 font-bold mb-4">30 segundos de vídeo no Outdoor LED</p>
              <div className="flex items-center justify-center gap-2 text-green-600 text-xs font-bold bg-white py-2 rounded-full shadow-sm mb-4">
                <CheckCircle size={14}/> Rotação 30 Dias
              </div>
              
              <div className="bg-white p-4 rounded-xl border border-teal-200 inline-block mb-4">
                 <img src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${PIX_PLAN_80}`} alt="QR Code PIX" className="w-40 h-40"/>
              </div>
              <p className="text-[10px] text-gray-400 break-all font-mono bg-white p-2 rounded border border-gray-100 mb-4">
                {PIX_PLAN_80}
              </p>
              <button 
                onClick={() => { navigator.clipboard.writeText(PIX_PLAN_80); window.alert("Código PIX Copiado!"); }}
                className="text-teal-600 font-bold text-sm underline hover:text-teal-800"
              >
                Copiar Código PIX
              </button>
            </div>
            
            <p className="text-sm text-gray-500 mb-6">Após realizar o pagamento de um dos planos, clique abaixo para enviar seu vídeo e o comprovante.</p>
            
            <Button onClick={() => setView(ViewState.AD_REQUEST)} className="w-full py-4 text-lg shadow-lg">
              JÁ PAGUEI, ENVIAR ANÚNCIO
            </Button>
          </div>
        </main>
      </div>
    );
  }

  // ... (Rest of component returns remain same)
  // [Omissão intencional para brevidade, o restante do retorno do componente é idêntico ao original, 
  //  apenas os handlers modificados acima afetam a lógica]
  
  if (view === ViewState.ADM_LOGIN) {
      return (
          <div className="min-h-screen bg-gray-900 flex items-center justify-center p-6">
              <div className="bg-gray-800 p-8 rounded-3xl w-full max-w-sm text-center border border-gray-700">
                  <div className="mb-6 flex justify-center">
                      <div className="p-4 bg-gray-700 rounded-full text-tea-primary">
                          <Lock size={32} />
                      </div>
                  </div>
                  <h2 className="text-2xl font-black text-white mb-2">Acesso Restrito</h2>
                  <p className="text-gray-400 text-sm mb-6">Área Administrativa Conexão TEA</p>
                  <input type="password" placeholder="PIN Secreto" value={admPinInput} onChange={e => setAdmPinInput(e.target.value)} className="w-full bg-gray-900 border border-gray-600 rounded-xl px-4 py-4 text-center text-lg font-black text-white outline-none focus:border-tea-primary mb-6" />
                  <div className="flex gap-3">
                      <button onClick={() => setView(ViewState.FEED)} className="flex-1 py-3 text-gray-400 font-bold hover:text-white">Cancelar</button>
                      <Button onClick={handleAdmLogin} className="flex-1">ENTRAR</Button>
                  </div>
              </div>
          </div>
      );
  }

  if (view === ViewState.ADM_DASHBOARD) {
      return (
          <div className="min-h-screen bg-gray-50 font-sans pb-20">
              <header className="bg-gray-900 text-white p-4 sticky top-0 z-40 flex justify-between items-center shadow-lg">
                  <h1 className="font-black text-xl flex items-center gap-2"><MonitorPlay /> Painel ADM</h1>
                  <button onClick={() => setView(ViewState.FEED)} className="text-sm font-bold bg-gray-800 px-3 py-1 rounded hover:bg-gray-700">Sair</button>
              </header>
              <main className="p-4 max-w-2xl mx-auto space-y-6">
                  
                  {/* PUBLICITY PROFILE MANAGEMENT */}
                  <div className="bg-white p-6 rounded-3xl shadow-sm border border-blue-200">
                      <h2 className="font-black text-lg text-blue-800 mb-4 flex items-center gap-2"><Megaphone size={20}/> Perfil Publicidade Oficial</h2>
                      <div className="flex items-center gap-4 mb-4">
                          <div className="relative group cursor-pointer" onClick={() => admAvatarFileRef.current?.click()}>
                              <img src={publicityUser.avatar} className="w-20 h-20 rounded-full object-cover border-4 border-blue-100" />
                              <div className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                  <Camera size={20} className="text-white"/>
                              </div>
                              <input type="file" ref={admAvatarFileRef} onChange={handleAdmAvatarChange} className="hidden" accept="image/*"/>
                          </div>
                          <div className="flex-1">
                              <label className="text-xs font-bold text-gray-500 mb-1 block">Nome de Exibição</label>
                              <div className="flex gap-2">
                                  <input 
                                      type="text" 
                                      value={publicityUser.name} 
                                      onChange={(e) => setPublicityUser(prev => ({...prev, name: e.target.value}))}
                                      className="flex-1 bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 font-bold text-gray-800 text-sm outline-none"
                                  />
                                  <button onClick={() => window.alert("Nome atualizado!")} className="p-2 bg-blue-100 text-blue-600 rounded-xl hover:bg-blue-200"><Save size={18}/></button>
                              </div>
                          </div>
                      </div>
                      
                      {/* DIRECT POST AS PUBLICITY USER */}
                      <div className="bg-blue-50 p-4 rounded-xl border border-blue-100">
                          <h3 className="font-bold text-blue-900 text-sm mb-2 flex items-center gap-2"><PenTool size={16}/> Publicar no Feed Direto</h3>
                          <textarea 
                              placeholder="Escreva algo como Conexão TEA Publicidade..."
                              value={admPostContent}
                              onChange={e => setAdmPostContent(e.target.value)}
                              className="w-full bg-white border border-blue-200 rounded-xl p-3 text-sm mb-3 focus:outline-none resize-none h-20"
                          />
                          <div className="flex gap-2 items-center">
                              <div onClick={() => admPostFileRef.current?.click()} className="flex-1 h-10 bg-white border border-blue-200 rounded-xl flex items-center justify-center cursor-pointer hover:bg-white/80">
                                   {admPostMedia ? (
                                       <span className="text-xs font-bold text-green-600 truncate px-2">{admPostMedia.type === 'video' ? 'Vídeo' : 'Imagem'} selecionada</span>
                                   ) : (
                                       <span className="text-xs font-bold text-blue-400 flex items-center gap-1"><ImagePlus size={16}/> Mídia</span>
                                   )}
                                   <input type="file" ref={admPostFileRef} onChange={handleAdmPostMediaSelect} className="hidden" accept="image/*,video/*"/>
                              </div>
                              <button onClick={handleAdmDirectPost} className="px-6 h-10 bg-blue-600 text-white font-bold rounded-xl text-sm hover:bg-blue-700 shadow-md">Publicar Agora</button>
                          </div>
                      </div>
                  </div>

                  {/* PENDING REQUESTS SECTION */}
                  {adRequests.length > 0 && (
                      <div className="bg-white p-6 rounded-3xl shadow-sm border border-yellow-200">
                          <h2 className="font-black text-lg text-yellow-800 mb-4 flex items-center gap-2"><AlertTriangle size={20}/> Pedidos Pendentes ({adRequests.length})</h2>
                          <div className="space-y-4">
                              {adRequests.map(req => (
                                  <div key={req.id} className="bg-yellow-50 p-4 rounded-xl border border-yellow-100">
                                      <div className="flex justify-between mb-2">
                                          <span className="font-bold text-gray-800">{req.userName}</span>
                                          <span className="text-xs text-gray-500">{new Date(req.timestamp).toLocaleDateString()}</span>
                                      </div>
                                      <div className="flex gap-3 mb-3">
                                          <div className="w-20 h-20 bg-gray-200 rounded-lg overflow-hidden">
                                              {req.mediaType === 'video' ? <video src={req.mediaUrl} className="w-full h-full object-cover"/> : <img src={req.mediaUrl} className="w-full h-full object-cover"/>}
                                          </div>
                                          <div className="w-20 h-20 bg-white border border-gray-200 rounded-lg overflow-hidden relative group">
                                              <img src={req.proofUrl} className="w-full h-full object-cover"/>
                                              <div className="absolute inset-0 bg-black/50 flex items-center justify-center text-white text-xs opacity-0 group-hover:opacity-100 transition-opacity">Comprovante</div>
                                          </div>
                                      </div>
                                      <p className="text-sm text-gray-600 mb-3 bg-white p-2 rounded border border-yellow-100">{req.description}</p>
                                      <div className="flex gap-2">
                                          <button onClick={() => handleRejectRequest(req.id)} className="flex-1 py-2 bg-red-100 text-red-600 font-bold rounded-lg text-xs hover:bg-red-200">Rejeitar</button>
                                          <button onClick={() => handleApproveRequest(req)} className="flex-1 py-2 bg-green-600 text-white font-bold rounded-lg text-xs hover:bg-green-700">Aprovar e Publicar</button>
                                      </div>
                                  </div>
                              ))}
                          </div>
                      </div>
                  )}

                  <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-200">
                      <h2 className="font-black text-lg text-gray-800 mb-4 flex items-center gap-2"><Plus size={20}/> Publicar Anúncio Rotativo</h2>
                      <div className="space-y-4">
                          <div onClick={() => admFileRef.current?.click()} className="w-full h-40 bg-gray-100 border-2 border-dashed border-gray-300 rounded-xl flex flex-col items-center justify-center cursor-pointer hover:bg-gray-200 transition-colors relative overflow-hidden">
                              {admMedia ? (admMedia.type === 'video' ? <video src={admMedia.url} className="w-full h-full object-cover" /> : <img src={admMedia.url} className="w-full h-full object-cover" />) : (<div className="text-center text-gray-400"><Upload className="mx-auto mb-2"/><span className="text-xs font-bold">Carregar Mídia</span></div>)}
                              <input type="file" ref={admFileRef} className="hidden" accept="image/*,video/*" onChange={handleAdmMediaSelect} />
                          </div>
                          <input type="text" placeholder="Nome do Cliente (para anúncio rotativo)" value={admFormClient} onChange={e => setAdmFormClient(e.target.value)} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 font-bold text-gray-800 outline-none" />
                          <input type="text" placeholder="Descrição do Anúncio (aparece no feed)" value={admFormDesc} onChange={e => setAdmFormDesc(e.target.value)} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 font-bold text-gray-800 outline-none" />
                          <textarea placeholder="Obs. Pagamento (Uso interno)" value={admFormNotes} onChange={e => setAdmFormNotes(e.target.value)} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 font-bold text-gray-800 outline-none resize-none h-20" />
                          <Button onClick={handleAdmPublish} className="w-full bg-green-600 hover:bg-green-700">PUBLICAR ANÚNCIO</Button>
                      </div>
                  </div>
                  <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-200">
                      <h2 className="font-black text-lg text-gray-800 mb-4 flex items-center gap-2"><MonitorPlay size={20}/> Anúncios Ativos ({adPlaylist.length})</h2>
                      <div className="space-y-3">
                          {adPlaylist.map((ad) => (
                              <div key={ad.id} className="flex gap-3 items-center bg-gray-50 p-3 rounded-xl border border-gray-100">
                                  <div className="w-16 h-16 bg-gray-200 rounded-lg overflow-hidden flex-shrink-0">
                                      {ad.type === 'video' ? <video src={ad.url} className="w-full h-full object-cover" /> : <img src={ad.url} className="w-full h-full object-cover" />}
                                  </div>
                                  <div className="flex-1 min-w-0">
                                      <h4 className="font-bold text-gray-800 truncate">{ad.clientName || 'Cliente Anônimo'}</h4>
                                      <p className="text-xs text-gray-500 truncate">{ad.description || 'Sem descrição'}</p>
                                  </div>
                                  <button onClick={() => handleAdmDelete(ad.id)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"><Trash2 size={20} /></button>
                              </div>
                          ))}
                          {adPlaylist.length === 0 && <p className="text-center text-gray-400 text-sm">Nenhum anúncio ativo.</p>}
                      </div>
                  </div>
              </main>
          </div>
      );
  }

  // USER SCREEN: AD REQUEST FORM
  if (view === ViewState.AD_REQUEST) {
      return (
          <div className="min-h-screen bg-gray-50 font-sans pb-24">
              <header className="bg-white p-4 sticky top-0 z-40 flex items-center gap-3 shadow-sm border-b border-gray-100">
                  <button onClick={() => setView(ViewState.AD_PLANS)}><ChevronLeft size={24} className="text-gray-600"/></button>
                  <h1 className="font-black text-lg text-gray-800">Enviar Anúncio</h1>
              </header>
              <main className="p-4 max-w-lg mx-auto space-y-6">
                  <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
                      <div className="text-center mb-6">
                          <h2 className="font-black text-2xl text-tea-primary mb-2">Detalhes do Anúncio</h2>
                          <p className="text-sm text-gray-500">Preencha os dados abaixo e anexe o comprovante do pagamento.</p>
                      </div>

                      <div className="space-y-4">
                          {/* Nome */}
                          <div>
                              <label className="block text-xs font-bold text-gray-500 mb-1 ml-1">SEU NOME / EMPRESA</label>
                              <input type="text" value={requestAdName} onChange={e => setRequestAdName(e.target.value)} className="w-full bg-gray-50 border-2 border-gray-100 rounded-xl px-4 py-3 font-bold outline-none focus:border-tea-primary" placeholder="Ex: Clínica ABC"/>
                          </div>

                          {/* Mídia do Anúncio */}
                          <div>
                              <label className="block text-xs font-bold text-gray-500 mb-1 ml-1">VÍDEO OU IMAGEM DO ANÚNCIO</label>
                              <div onClick={() => requestAdFileRef.current?.click()} className="w-full h-40 bg-gray-50 border-2 border-dashed border-gray-300 rounded-xl flex flex-col items-center justify-center cursor-pointer hover:bg-gray-100 relative overflow-hidden">
                                  {requestAdMedia ? (
                                      requestAdMedia.type === 'video' ? <video src={requestAdMedia.url} className="w-full h-full object-cover"/> : <img src={requestAdMedia.url} className="w-full h-full object-cover"/>
                                  ) : (
                                      <div className="text-center text-gray-400">
                                          <Upload className="mx-auto mb-2"/>
                                          <span className="text-xs font-bold">Toque para carregar</span>
                                      </div>
                                  )}
                                  <input type="file" ref={requestAdFileRef} onChange={handleRequestAdMediaSelect} className="hidden" accept="image/*,video/*"/>
                              </div>
                          </div>

                          {/* Descrição */}
                          <div>
                              <label className="block text-xs font-bold text-gray-500 mb-1 ml-1">DESCRIÇÃO CURTA</label>
                              <input type="text" value={requestAdDesc} onChange={e => setRequestAdDesc(e.target.value)} className="w-full bg-gray-50 border-2 border-gray-100 rounded-xl px-4 py-3 font-bold outline-none focus:border-tea-primary" placeholder="Ex: Promoção de inauguração"/>
                          </div>

                          {/* Comprovante */}
                          <div className="bg-blue-50 p-4 rounded-xl border border-blue-100">
                              <label className="block text-xs font-bold text-gray-500 mb-1 ml-1">COMPROVANTE DE PAGAMENTO</label>
                              <div onClick={() => requestProofFileRef.current?.click()} className="w-full h-12 bg-white border border-blue-200 rounded-lg flex items-center justify-center cursor-pointer hover:bg-blue-50">
                                  {requestAdProof ? (
                                      <span className="text-green-600 text-xs font-bold flex items-center gap-1"><Check size={14}/> Comprovante Anexado</span>
                                  ) : (
                                      <span className="text-blue-400 text-xs font-bold flex items-center gap-1"><Receipt size={14}/> Anexar Comprovante</span>
                                  )}
                                  <input type="file" ref={requestProofFileRef} onChange={handleRequestProofSelect} className="hidden" accept="image/*"/>
                              </div>
                          </div>

                          <Button onClick={handleSubmitAdRequest} className="w-full py-4 text-lg bg-green-600 hover:bg-green-700">ENVIAR PEDIDO</Button>
                      </div>
                  </div>
              </main>
          </div>
      );
  }

  return (
    <div className="min-h-screen bg-tea-light font-sans text-gray-800 pb-24">
      {/* Call Overlay */}
      {callSession.isActive && (
          <div className="fixed inset-0 z-[100] bg-black/90 flex flex-col items-center justify-center p-6 animate-in fade-in duration-300">
              <div className="relative w-full max-w-sm flex flex-col items-center">
                  <img src={callSession.partner?.avatar} className="w-32 h-32 rounded-full border-4 border-white mb-6 shadow-2xl animate-pulse" />
                  <h3 className="text-white font-black text-2xl mb-2">{callSession.partner?.name}</h3>
                  <p className="text-gray-400 font-bold mb-12 animate-pulse">
                      {callSession.status === 'calling' ? 'Chamando...' : 'Conectado'}
                  </p>
                  
                  {callSession.type === 'video' && callSession.status === 'connected' && (
                      <div className="w-full h-48 bg-gray-800 rounded-2xl mb-8 flex items-center justify-center border border-gray-700">
                          <Video size={48} className="text-gray-500" />
                      </div>
                  )}

                  <div className="flex gap-6">
                      <button className="p-4 bg-gray-600 rounded-full text-white hover:bg-gray-500 transition-all"><MicOff size={28} /></button>
                      <button onClick={endCall} className="p-4 bg-red-600 rounded-full text-white hover:bg-red-700 shadow-xl shadow-red-900/50 scale-110 transition-all"><PhoneOff size={32} /></button>
                      {callSession.type === 'video' && <button className="p-4 bg-gray-600 rounded-full text-white hover:bg-gray-500 transition-all"><Video size={28} /></button>}
                  </div>
              </div>
          </div>
      )}

      <header className="fixed top-0 left-0 right-0 bg-white border-b-2 border-gray-100 z-40 h-16 px-4 flex items-center justify-between shadow-sm">
         <div className="flex flex-col justify-center">
            <h1 className="font-display font-black text-xl text-tea-primary tracking-tight leading-none">Conexão TEA</h1>
            <span className="text-[10px] text-green-600 font-bold flex items-center gap-1 mt-0.5"><span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span> {onlineUsers} online</span>
         </div>
         <div className="flex items-center gap-3">
            <button onClick={() => setShowSearch(!showSearch)} className="p-2 text-gray-400 hover:text-tea-primary bg-gray-50 rounded-xl transition-colors"><Search size={22} /></button>
            <button onClick={() => setShowNotifications(!showNotifications)} className="p-2 text-gray-400 hover:text-tea-primary bg-gray-50 rounded-xl transition-colors relative">
                <Bell size={22} />
                {notifications.some(n => !n.read) && <span className="absolute top-2 right-2 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white"></span>}
            </button>
            <button onClick={() => setIsSettingsOpen(true)} className="p-2 text-gray-400 hover:text-tea-primary bg-gray-50 rounded-xl"><Menu size={22} /></button>
         </div>
         {showSearch && (
             <div className="absolute top-16 left-0 right-0 bg-white p-3 border-b border-gray-100 shadow-md z-30 animate-in slide-in-from-top-2">
                 <input 
                    type="text" 
                    placeholder="Pesquisar..." 
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    className="w-full bg-gray-50 border-2 border-gray-200 rounded-xl px-4 py-3 font-bold text-gray-700 outline-none focus:border-tea-primary"
                    autoFocus
                 />
             </div>
         )}
         {showNotifications && (
            <div className="absolute top-16 right-4 w-80 bg-white rounded-3xl shadow-2xl border border-gray-100 z-50 overflow-hidden animate-in slide-in-from-top-2">
                <div className="p-4 border-b border-gray-100 flex justify-between items-center">
                    <h3 className="font-black text-gray-800">Notificações</h3>
                    <button onClick={() => setShowNotifications(false)}><X size={20} className="text-gray-400 hover:text-tea-primary"/></button>
                </div>
                <div className="max-h-[400px] overflow-y-auto">
                    {notifications.map(n => (
                        <div key={n.id} className={`p-4 border-b border-gray-50 hover:bg-gray-50 flex gap-3 ${!n.read ? 'bg-blue-50/30' : ''}`}>
                            <div className="w-10 h-10 rounded-full bg-tea-light flex items-center justify-center text-tea-primary flex-shrink-0">
                                <Bell size={18} />
                            </div>
                            <div>
                                <p className="text-sm font-medium text-gray-700 leading-snug">{n.content}</p>
                                <span className="text-[10px] font-bold text-gray-400 mt-1 block">{n.timestamp}</span>
                            </div>
                        </div>
                    ))}
                    {notifications.length === 0 && <div className="p-6 text-center text-gray-400 font-bold text-sm">Nenhuma notificação nova.</div>}
                </div>
            </div>
         )}
      </header>
      {isSettingsOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm" onClick={() => setIsSettingsOpen(false)}>
           <div className="absolute right-0 top-0 bottom-0 w-80 bg-white shadow-2xl p-6 overflow-y-auto border-l-4 border-tea-primary" onClick={e => e.stopPropagation()}>
              <div className="flex items-center justify-between mb-8">
                 <h2 className="font-black text-2xl text-gray-800">Menu</h2>
                 <button onClick={() => setIsSettingsOpen(false)}><X size={24} className="text-gray-400 hover:text-tea-primary"/></button>
              </div>
              <div className="space-y-2">
                 <button onClick={() => setSettingsModalType('profile')} className="w-full flex items-center gap-3 p-4 font-bold text-gray-600 hover:bg-blue-50 rounded-xl"><UserIcon size={20}/> Dados Pessoais</button>
                 <button onClick={() => setSettingsModalType('security')} className="w-full flex items-center gap-3 p-4 font-bold text-gray-600 hover:bg-blue-50 rounded-xl"><Shield size={20}/> Segurança</button>
                 <button onClick={() => setSettingsModalType('delete_account')} className="w-full flex items-center gap-3 p-4 font-bold text-gray-600 hover:bg-red-50 hover:text-red-500 rounded-xl transition-colors"><Trash2 size={20}/> Excluir Conta</button>
                 <div className="h-px bg-gray-200 my-4"></div>
                 <button onClick={handleLogout} className="w-full flex items-center gap-3 p-4 font-bold text-red-500 hover:bg-red-50 rounded-xl"><LogIn size={20} className="rotate-180"/> Sair da Conta</button>
              </div>
           </div>
        </div>
      )}
      {settingsModalType !== 'none' && (
          <div className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setSettingsModalType('none')}>
              <div className="bg-white rounded-3xl w-full max-w-sm p-6 shadow-2xl" onClick={e => e.stopPropagation()}>
                  <div className="flex justify-between items-center mb-6">
                      <h3 className="font-black text-xl text-gray-800">{settingsModalType === 'profile' ? 'Dados Pessoais' : settingsModalType === 'delete_account' ? 'Excluir Conta' : 'Segurança'}</h3>
                      <button onClick={() => setSettingsModalType('none')}><X size={24} className="text-gray-400"/></button>
                  </div>
                  {settingsModalType === 'profile' && (
                      <div className="space-y-4">
                           <div className="flex justify-center mb-4 relative w-fit mx-auto">
                                <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-gray-100 shadow-md">
                                    <img src={tempUserData.avatar} className="w-full h-full object-cover" />
                                </div>
                                <div onClick={() => settingsAvatarInputRef.current?.click()} className="absolute bottom-0 right-0 bg-tea-primary text-white p-2 rounded-full cursor-pointer shadow-lg hover:bg-blue-600">
                                    <Camera size={16} />
                                </div>
                                <input type="file" ref={settingsAvatarInputRef} className="hidden" accept="image/*" onChange={handleAvatarChange} />
                           </div>
                          <input type="text" value={tempUserData.name} onChange={e => setTempUserData({...tempUserData, name: sanitizeInput(e.target.value)})} placeholder="Nome" className="w-full bg-gray-50 border-2 border-gray-100 rounded-xl px-4 py-3 font-bold" />
                          <input type="email" value={tempUserData.email || ''} onChange={e => setTempUserData({...tempUserData, email: sanitizeInput(e.target.value)})} placeholder="Email" className="w-full bg-gray-50 border-2 border-gray-100 rounded-xl px-4 py-3 font-bold" />
                          <input type="tel" value={tempUserData.phone || ''} onChange={e => setTempUserData({...tempUserData, phone: sanitizeInput(e.target.value)})} placeholder="Telefone" className="w-full bg-gray-50 border-2 border-gray-100 rounded-xl px-4 py-3 font-bold" />
                          <div className="pt-2 border-t border-gray-100">
                              <label className="text-xs font-bold text-gray-500 mb-1 block uppercase">Chave Pix (Para Doações)</label>
                              <input type="text" value={tempUserData.pixKey || ''} onChange={e => setTempUserData({...tempUserData, pixKey: sanitizeInput(e.target.value)})} placeholder="CPF, Email, Telefone ou Aleatória" className="w-full bg-blue-50 border-2 border-blue-100 rounded-xl px-4 py-3 font-bold text-gray-800" />
                          </div>
                          <Button onClick={handleSaveProfile} className="w-full mt-4 flex items-center gap-2"><Save size={18}/> Salvar</Button>
                      </div>
                  )}
                  {settingsModalType === 'security' && (
                       <div className="space-y-4">
                           <p className="text-sm text-gray-500">Para sua segurança, solicitaremos um código antes de alterar a senha.</p>
                           {!isPasswordChangeAllowed ? (
                               <>
                                   {securityCodeSent ? (
                                       <div className="space-y-2">
                                           <input type="text" placeholder="Código (123456)" value={securityCodeInput} onChange={e => setSecurityCodeInput(e.target.value)} className="w-full bg-gray-50 border-2 border-gray-200 rounded-xl px-4 py-3 text-center font-black tracking-widest" />
                                           <Button onClick={handleVerifySecurityCode} className="w-full">Verificar Código</Button>
                                       </div>
                                   ) : (
                                       <Button onClick={handleSecurityCodeRequest} className="w-full">Solicitar Código de Segurança</Button>
                                   )}
                               </>
                           ) : (
                               <div className="space-y-2">
                                   <input type="password" placeholder="Nova Senha" className="w-full bg-gray-50 border-2 border-gray-100 rounded-xl px-4 py-3 font-bold" />
                                   <Button onClick={() => { window.alert("Senha alterada!"); setSettingsModalType('none'); }} className="w-full">Salvar Nova Senha</Button>
                               </div>
                           )}
                       </div>
                  )}
                  {settingsModalType === 'delete_account' && (
                      <div className="space-y-4">
                          <p className="text-sm text-gray-500">Conte-nos o motivo:</p>
                          <select value={deleteReason} onChange={e => setDeleteReason(e.target.value)} className="w-full bg-gray-50 border-2 border-gray-100 rounded-xl px-4 py-3 font-bold outline-none">
                              <option value="">Selecione...</option>
                              <option value="not_useful">Não é útil</option>
                              <option value="privacy">Privacidade</option>
                              <option value="other">Outro</option>
                          </select>
                          <Button onClick={handleDeleteAccount} variant="danger" className="w-full" disabled={!deleteReason}>Confirmar Exclusão</Button>
                      </div>
                  )}
              </div>
          </div>
      )}
      <main className="pt-20 px-4 max-w-lg mx-auto pb-20">
         {view === ViewState.FEED && (
            <>
               <div className="mb-8 relative">
                  <div className="sticky top-16 z-30 bg-tea-light py-2 -mx-4 px-4 shadow-sm mb-4 flex justify-center">
                     <button onClick={() => setView(ViewState.AD_PLANS)} className="bg-red-600 text-white py-2 px-8 rounded-full text-xs font-black shadow-md hover:bg-red-700 transition-all uppercase tracking-wider">DIVULGAR AQUI</button>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                     <div className="flex flex-col gap-3">
                        <button onClick={() => setShowDiaryModal(true)} className="flex flex-col items-center gap-1"><div className="w-12 h-12 bg-tea-accent rounded-2xl flex items-center justify-center shadow-md"><BookOpen size={20} className="text-yellow-900" /></div><span className="text-[9px] font-black text-gray-500 uppercase">Diário</span></button>
                     </div>
                     <div className="flex-1 max-w-[280px] h-32 bg-gray-900 rounded-xl border-4 border-gray-800 shadow-2xl overflow-hidden relative group cursor-pointer" onClick={() => setShowAdModal(true)}>
                        {currentAd ? (
                            currentAd.type === 'video' ? (
                                <video src={currentAd.url} autoPlay muted loop playsInline className="absolute inset-0 w-full h-full object-cover brightness-110 contrast-105" />
                            ) : (
                                <img src={currentAd.url} alt="Publicidade" className="absolute inset-0 w-full h-full object-cover brightness-110 contrast-105" />
                            )
                        ) : (
                            <div className="absolute inset-0 flex items-center justify-center bg-gray-900 text-gray-600 font-bold">Sem Anúncios</div>
                        )}
                        <div className="absolute bottom-2 right-2 z-30">
                           <span className="text-[8px] font-mono text-green-400 animate-pulse bg-black/50 px-1 rounded">PUBLICIDADE</span>
                        </div>
                     </div>
                     <div className="flex flex-col gap-3">
                        <button onClick={() => setShowReportModal(true)} className="flex flex-col items-center gap-1"><div className="w-14 h-14 bg-tea-secondary rounded-2xl flex items-center justify-center shadow-md"><Megaphone size={24} className="text-white" /></div><span className="text-[10px] font-black text-gray-500 uppercase">Denúncia</span></button>
                     </div>
                  </div>
               </div>
               <CreatePost currentUser={user} onPostCreated={handlePostCreated} />
               <div className="space-y-6">
                  {posts.map(post => (
                     <PostCard key={post.id} post={post} currentUser={user} onComment={handleComment} onShare={handleShare} onViewProfile={handleViewProfile} />
                  ))}
                  {posts.length === 0 && (
                      <div className="text-center py-10 text-gray-400 font-bold">
                          <p>O feed está vazio.</p>
                          <p className="text-sm">Seja o primeiro a publicar!</p>
                      </div>
                  )}
               </div>
               {isLoadingMorePosts && <div className="flex justify-center py-6"><Loader2 className="animate-spin text-tea-primary" /></div>}
            </>
         )}

         {view === ViewState.GROUPS && (
             <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden pb-6">
                 <div className="p-6">
                     <div className="flex justify-between items-center mb-6">
                        <h2 className="font-black text-2xl text-tea-primary flex items-center gap-2"><Users size={28}/> Grupos</h2>
                        <button onClick={() => setShowCreateGroupModal(true)} className="px-4 py-2 bg-tea-primary text-white rounded-xl font-bold text-sm shadow-md hover:bg-blue-600 flex items-center gap-2"><Plus size={16}/> Criar</button>
                     </div>
                     <div className="space-y-4">
                         {groups.map(group => (
                             <div key={group.id} className="p-4 border border-gray-100 rounded-2xl flex items-center justify-between hover:bg-gray-50 transition-colors">
                                 <div>
                                     <h3 className="font-bold text-gray-800 text-lg">{group.name}</h3>
                                     <p className="text-sm text-gray-500 mb-2">{group.desc}</p>
                                     <span className="text-xs font-bold text-tea-primary bg-blue-50 px-2 py-1 rounded">{group.members} membros</span>
                                 </div>
                                 <button 
                                     onClick={() => handleJoinGroup(group.id)}
                                     className={`px-4 py-2 rounded-xl font-bold text-sm transition-all ${group.joined ? 'bg-gray-100 text-gray-500' : 'bg-tea-green text-white shadow-green-200 shadow-md'}`}
                                 >
                                     {group.joined ? 'Entrou' : 'Participar'}
                                 </button>
                             </div>
                         ))}
                     </div>
                 </div>
                 {showCreateGroupModal && (
                    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setShowCreateGroupModal(false)}>
                        <div className="bg-white rounded-3xl p-6 w-full max-w-sm" onClick={e => e.stopPropagation()}>
                            <h3 className="font-black text-xl mb-4 text-gray-800">Novo Grupo</h3>
                            <input className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 mb-3 font-bold outline-none" placeholder="Nome do Grupo" value={newGroupName} onChange={e => setNewGroupName(e.target.value)} />
                            <input className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 mb-4 font-bold outline-none" placeholder="Descrição Curta" value={newGroupDesc} onChange={e => setNewGroupDesc(e.target.value)} />
                            <div className="flex gap-2">
                                <button className="flex-1 py-3 bg-gray-100 rounded-xl font-bold text-gray-500" onClick={() => setShowCreateGroupModal(false)}>Cancelar</button>
                                <button className="flex-1 py-3 bg-tea-primary text-white rounded-xl font-bold" onClick={handleCreateGroup}>Criar</button>
                            </div>
                        </div>
                    </div>
                 )}
             </div>
         )}

         {view === ViewState.RIGHTS && (
             <div className="space-y-4">
                 <div className="bg-gradient-to-r from-tea-secondary to-orange-400 p-6 rounded-3xl text-white shadow-lg mb-6">
                     <h2 className="font-black text-2xl flex items-center gap-2 mb-2"><Scale size={28}/> Direitos & Leis</h2>
                     <p className="opacity-90 font-medium">Informação é poder. Conheça seus direitos garantidos por lei.</p>
                 </div>
                 
                 {[
                     { title: "Lei Berenice Piana (12.764/12)", desc: "Define o autismo como deficiência para todos os efeitos legais, garantindo direitos como acesso à educação, saúde e assistência social." },
                     { title: "CIPTEA (Carteira de Identificação)", desc: "Garante prioridade no atendimento e no acesso aos serviços públicos e privados, em especial nas áreas de saúde, educação e assistência social." },
                     { title: "BPC / LOAS", desc: "Benefício de um salário mínimo mensal para pessoas com deficiência que comprovem não possuir meios de prover a própria manutenção nem de tê-la provida por sua família." },
                     { title: "Prioridade em Filas", desc: "A Lei 10.048/00 garante atendimento prioritário em repartições públicas, empresas concessionárias de serviços públicos e instituições financeiras." },
                     { title: "Redução de Jornada", desc: "Servidores públicos federais (e de muitos estados/municípios) que tenham cônjuge, filho ou dependente com deficiência têm direito a horário especial." }
                 ].map((item, idx) => (
                     <div key={idx} className="bg-white p-5 rounded-3xl shadow-sm border border-gray-100 hover:border-tea-secondary/30 transition-colors">
                         <h3 className="font-black text-gray-800 text-lg mb-2 flex items-center gap-2"><CheckCircle size={18} className="text-tea-green"/> {item.title}</h3>
                         <p className="text-gray-600 leading-relaxed text-sm">{item.desc}</p>
                     </div>
                 ))}
             </div>
         )}

         {view === ViewState.PROFILE && viewingUser && (
             <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden pb-6">
                 <div className="h-32 bg-tea-primary relative">
                     <button onClick={() => setView(ViewState.FEED)} className="absolute top-4 left-4 bg-black/20 p-2 rounded-full text-white"><ChevronLeft size={24}/></button>
                 </div>
                 <div className="px-6 -mt-12 text-center">
                     <div className="w-24 h-24 rounded-full border-4 border-white bg-gray-200 mx-auto overflow-hidden shadow-md">
                         <img src={viewingUser.avatar} className="w-full h-full object-cover" />
                     </div>
                     <div className="mt-3">
                         <h2 className="font-black text-2xl text-gray-800 flex items-center justify-center gap-2">
                             {viewingUser.name}
                             {viewingUser.isVerified && <Puzzle size={20} className="text-tea-primary fill-current"/>}
                         </h2>
                         <span className="inline-block px-3 py-1 bg-gray-100 rounded-full text-xs font-bold text-gray-500 mt-1">{viewingUser.role}</span>
                     </div>
                     <div className="flex justify-center gap-8 mt-6 border-t border-b border-gray-100 py-4">
                         <div className="text-center">
                             <span className="block font-black text-xl text-gray-800">{viewingUser.followers || 0}</span>
                             <span className="text-xs text-gray-400 font-bold uppercase">Seguidores</span>
                         </div>
                         <div className="text-center">
                             <span className="block font-black text-xl text-gray-800">{viewingUser.following || 0}</span>
                             <span className="text-xs text-gray-400 font-bold uppercase">Seguindo</span>
                         </div>
                         <div className="text-center">
                             <span className="block font-black text-xl text-gray-800">{viewingUser.likes || 0}</span>
                             <span className="text-xs text-gray-400 font-bold uppercase">Curtidas</span>
                         </div>
                     </div>
                     <div className="mt-6 flex gap-3 justify-center">
                         <Button className="flex-1" onClick={() => handleChatSelect(viewingUser)}>Mensagem</Button>
                         <button className="p-3 bg-gray-100 rounded-xl text-gray-600 font-bold"><UserPlus size={20}/></button>
                     </div>
                 </div>
             </div>
         )}

         {view === ViewState.MESSAGES && (
             <ChatAssistant onBack={() => setView(ViewState.FEED)} />
         )}
      </main>

      {/* --- MODALS RESTORED HERE --- */}
      
      {/* DIARY MODAL */}
      {showDiaryModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setShowDiaryModal(false)}>
           <div className="bg-white rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden border-t-8 border-tea-accent" onClick={e => e.stopPropagation()}>
              <div className="bg-yellow-50 p-4 border-b border-yellow-100 flex justify-between items-center">
                 <h3 className="font-black text-xl text-yellow-800 flex items-center gap-2"><BookOpen size={24}/> Meu Diário</h3>
                 <button onClick={() => setShowDiaryModal(false)}><X size={24} className="text-yellow-600 hover:text-yellow-800"/></button>
              </div>
              <div className="p-6 space-y-4">
                 <input 
                    type="text" 
                    placeholder="Para quem é este registro? (Ex: Meu filho, Eu mesmo)" 
                    value={diaryFor}
                    onChange={e => setDiaryFor(e.target.value)}
                    className="w-full bg-gray-50 border-2 border-yellow-100 rounded-xl px-4 py-3 font-bold text-gray-700 outline-none focus:border-yellow-400"
                 />
                 <textarea 
                    placeholder="Como foi o dia hoje? Alguma conquista ou desafio?"
                    value={diaryContent}
                    onChange={e => setDiaryContent(e.target.value)}
                    className="w-full h-32 bg-gray-50 border-2 border-yellow-100 rounded-xl p-4 text-gray-700 resize-none outline-none focus:border-yellow-400"
                 />
                 
                 <div onClick={() => diaryFileRef.current?.click()} className="w-full h-32 bg-yellow-50 border-2 border-dashed border-yellow-300 rounded-xl flex flex-col items-center justify-center cursor-pointer hover:bg-yellow-100 transition-colors relative overflow-hidden group">
                     {draftMedia ? (
                         <img src={draftMedia.url} className="w-full h-full object-cover" />
                     ) : (
                         <div className="text-center text-yellow-600">
                             <Camera size={32} className="mx-auto mb-2 opacity-50 group-hover:scale-110 transition-transform"/>
                             <span className="text-sm font-bold">Adicionar Foto do Dia</span>
                         </div>
                     )}
                     <div className="absolute inset-0 bg-black/10 opacity-0 group-hover:opacity-100 transition-opacity"/>
                 </div>
                 <input type="file" ref={diaryFileRef} accept="image/*" className="hidden" onChange={e => handleMediaSelect(e, 'image')} />
                 
                 <Button onClick={handleDiarySubmit} className="w-full bg-yellow-400 hover:bg-yellow-500 text-yellow-900 border-b-4 border-yellow-600 active:border-b-0 active:translate-y-1">
                    SALVAR NO DIÁRIO
                 </Button>
              </div>
           </div>
        </div>
      )}

      {/* REPORT MODAL */}
      {showReportModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setShowReportModal(false)}>
           <div className="bg-white rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden border-t-8 border-tea-secondary" onClick={e => e.stopPropagation()}>
              <div className="bg-red-50 p-4 border-b border-red-100 flex justify-between items-center">
                 <h3 className="font-black text-xl text-red-800 flex items-center gap-2"><Megaphone size={24}/> Fazer Denúncia</h3>
                 <button onClick={() => setShowReportModal(false)}><X size={24} className="text-red-600 hover:text-red-800"/></button>
              </div>
              <div className="p-6 space-y-4">
                 <div className="p-3 bg-red-50 border border-red-100 rounded-xl text-xs text-red-800 font-medium">
                    Sua denúncia é pública e ajuda a alertar a comunidade. Use com responsabilidade.
                 </div>
                 
                 <select 
                    value={reportType} 
                    onChange={e => setReportType(e.target.value)} 
                    className="w-full bg-gray-50 border-2 border-gray-200 rounded-xl px-4 py-3 font-bold text-gray-700 outline-none focus:border-red-400"
                 >
                    <option value="">Selecione o Tipo de Violação</option>
                    <option value="Preconceito / Discriminação">Preconceito / Discriminação</option>
                    <option value="Falta de Acessibilidade">Falta de Acessibilidade</option>
                    <option value="Negligência Médica/Terapêutica">Negligência Médica/Terapêutica</option>
                    <option value="Bullying Escolar">Bullying Escolar</option>
                    <option value="Outro">Outro</option>
                 </select>

                 <div className="flex gap-3">
                     <input 
                        type="text" 
                        placeholder="Cidade" 
                        value={reportCity}
                        onChange={e => setReportCity(e.target.value)}
                        className="flex-1 bg-gray-50 border-2 border-gray-200 rounded-xl px-4 py-3 font-bold outline-none"
                     />
                     <input 
                        type="text" 
                        placeholder="UF" 
                        maxLength={2}
                        value={reportState}
                        onChange={e => setReportState(e.target.value.toUpperCase())}
                        className="w-20 bg-gray-50 border-2 border-gray-200 rounded-xl px-4 py-3 font-bold outline-none text-center"
                     />
                 </div>

                 <textarea 
                    placeholder="Descreva o ocorrido com detalhes..."
                    value={reportDescription}
                    onChange={e => setReportDescription(e.target.value)}
                    className="w-full h-32 bg-gray-50 border-2 border-gray-200 rounded-xl p-4 text-gray-700 resize-none outline-none focus:border-red-400"
                 />
                 
                 <div className="flex gap-2">
                     <div onClick={() => reportImageRef.current?.click()} className="flex-1 h-12 bg-gray-100 rounded-xl flex items-center justify-center gap-2 cursor-pointer hover:bg-gray-200 font-bold text-gray-500 text-sm">
                         <Camera size={18}/> Foto
                         <input type="file" ref={reportImageRef} accept="image/*" className="hidden" onChange={e => handleMediaSelect(e, 'image')} />
                     </div>
                     <div onClick={() => reportVideoRef.current?.click()} className="flex-1 h-12 bg-gray-100 rounded-xl flex items-center justify-center gap-2 cursor-pointer hover:bg-gray-200 font-bold text-gray-500 text-sm">
                         <Video size={18}/> Vídeo
                         <input type="file" ref={reportVideoRef} accept="video/*" className="hidden" onChange={e => handleMediaSelect(e, 'video')} />
                     </div>
                 </div>
                 {draftMedia && (
                     <div className="relative h-20 bg-gray-900 rounded-xl overflow-hidden">
                         {draftMedia.type === 'video' ? <video src={draftMedia.url} className="w-full h-full object-cover"/> : <img src={draftMedia.url} className="w-full h-full object-cover"/>}
                         <button onClick={() => setDraftMedia(null)} className="absolute top-1 right-1 bg-black/50 text-white rounded-full p-1"><X size={14}/></button>
                     </div>
                 )}

                 <Button onClick={handleReportSubmit} className="w-full bg-red-600 hover:bg-red-700 text-white shadow-lg shadow-red-200">
                    PUBLICAR DENÚNCIA
                 </Button>
              </div>
           </div>
        </div>
      )}

      {/* AD MODAL (FULLSCREEN) */}
      {showAdModal && currentAd && (
          <div className="fixed inset-0 z-[80] bg-black flex flex-col items-center justify-center animate-in fade-in duration-300">
              <button onClick={() => setShowAdModal(false)} className="absolute top-6 right-6 text-white bg-white/20 p-2 rounded-full backdrop-blur-md z-50"><X size={32}/></button>
              <div className="w-full max-w-lg aspect-[9/16] relative bg-black">
                   {currentAd.type === 'video' ? (
                       <video src={currentAd.url} autoPlay controls className="w-full h-full object-contain" />
                   ) : (
                       <img src={currentAd.url} className="w-full h-full object-contain" />
                   )}
                   <div className="absolute bottom-0 left-0 right-0 p-8 bg-gradient-to-t from-black via-black/60 to-transparent">
                       <h2 className="text-white font-black text-2xl mb-2">{currentAd.clientName}</h2>
                       <p className="text-gray-200 text-lg leading-snug">{currentAd.description}</p>
                       <button className="w-full bg-white text-black font-black py-4 rounded-xl mt-6 uppercase tracking-widest hover:scale-105 transition-transform">Saiba Mais</button>
                   </div>
              </div>
          </div>
      )}

      {/* NAVIGATION BAR */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 h-20 pb-2 z-40 max-w-lg mx-auto w-full shadow-[0_-4px_20px_rgba(0,0,0,0.05)]">
        <div className="grid grid-cols-5 h-full items-center px-2 gap-1">
          <button 
            onClick={() => setView(ViewState.FEED)} 
            className={`flex flex-col items-center gap-1 transition-all ${view === ViewState.FEED ? 'text-tea-primary -translate-y-1' : 'text-gray-400'}`}
          >
            <Home size={26} className={view === ViewState.FEED ? "fill-current" : ""} />
            <span className={`text-[9px] font-bold ${view === ViewState.FEED ? 'opacity-100' : 'opacity-0'}`}>Início</span>
          </button>

          <button 
            onClick={() => setView(ViewState.RIGHTS)} 
            className={`flex flex-col items-center gap-1 transition-all ${view === ViewState.RIGHTS ? 'text-tea-primary -translate-y-1' : 'text-gray-400'}`}
          >
            <Scale size={26} className={view === ViewState.RIGHTS ? "fill-current" : ""} />
            <span className={`text-[9px] font-bold ${view === ViewState.RIGHTS ? 'opacity-100' : 'opacity-0'}`}>Direitos</span>
          </button>
          
          <button 
            onClick={() => { setActiveChatUser(null); setView(ViewState.MESSAGES); }} 
            className={`flex flex-col items-center gap-1 transition-all ${view === ViewState.MESSAGES ? 'text-tea-primary -translate-y-1' : 'text-gray-400'}`}
          >
            <div className="relative">
                <MessageCircle size={26} className={view === ViewState.MESSAGES ? "fill-current" : ""} />
                {unreadMessages > 0 && <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[9px] font-black w-4 h-4 rounded-full flex items-center justify-center border-2 border-white">{unreadMessages}</span>}
            </div>
            <span className={`text-[9px] font-bold ${view === ViewState.MESSAGES ? 'opacity-100' : 'opacity-0'}`}>Chat</span>
          </button>

          <button 
            onClick={() => setView(ViewState.GROUPS)} 
            className={`flex flex-col items-center gap-1 transition-all ${view === ViewState.GROUPS ? 'text-tea-primary -translate-y-1' : 'text-gray-400'}`}
          >
            <Users size={26} className={view === ViewState.GROUPS ? "fill-current" : ""} />
            <span className={`text-[9px] font-bold ${view === ViewState.GROUPS ? 'opacity-100' : 'opacity-0'}`}>Grupos</span>
          </button>

          <button 
            onClick={() => { setViewingUser(user); setView(ViewState.PROFILE); }} 
            className={`flex flex-col items-center gap-1 transition-all ${view === ViewState.PROFILE ? 'text-tea-primary -translate-y-1' : 'text-gray-400'}`}
          >
            <UserIcon size={26} className={view === ViewState.PROFILE ? "fill-current" : ""} />
            <span className={`text-[9px] font-bold ${view === ViewState.PROFILE ? 'opacity-100' : 'opacity-0'}`}>Perfil</span>
          </button>
        </div>
      </nav>
    </div>
  );
}