
import React, { useState, useRef, useEffect } from 'react';
import ProfessorPico from './components/ProfessorPico';
import { askProfessorPico, getPicoVoice, decodeAudioData } from './services/geminiService';
import { Message, CharacterState } from './types';

const THINKING_PHRASES = [
  "Analizando tu consulta...",
  "Buscando la mejor respuesta...",
  "Procesando información...",
  "Consultando fuentes...",
  "Sintetizando sabiduría...",
  "Reflexionando con profundidad..."
];

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [status, setStatus] = useState<CharacterState>(CharacterState.IDLE);
  const [isListening, setIsListening] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [thinkingIndex, setThinkingIndex] = useState(0);
  
  const scrollRef = useRef<HTMLDivElement>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
    }
  }, [messages, status]);

  // Rotación de frases de pensamiento
  useEffect(() => {
    let interval: number | undefined;
    if (status === CharacterState.THINKING) {
      setThinkingIndex(0);
      interval = window.setInterval(() => {
        setThinkingIndex((prev) => (prev + 1) % THINKING_PHRASES.length);
      }, 2000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [status]);

  // Configuración de Reconocimiento de Voz
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.lang = 'es-ES';

      recognitionRef.current.onresult = (event: any) => {
        const transcript = Array.from(event.results)
          .map((result: any) => result[0])
          .map((result: any) => result.transcript)
          .join('');
        setInput(transcript);
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
      };
    }
  }, []);

  const toggleListening = () => {
    if (!recognitionRef.current) {
      setError("Su navegador no soporta el reconocimiento de voz.");
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
    } else {
      setError(null);
      setIsListening(true);
      recognitionRef.current.start();
    }
  };

  const playResponse = async (text: string) => {
    try {
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      const ctx = audioContextRef.current;
      const audioBytes = await getPicoVoice(text);
      const audioBuffer = await decodeAudioData(audioBytes, ctx);
      
      const source = ctx.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(ctx.destination);
      
      setStatus(CharacterState.TALKING);
      source.start();
      
      source.onended = () => {
        setStatus(CharacterState.IDLE);
      };
    } catch (err) {
      console.error("Error al reproducir voz:", err);
      setStatus(CharacterState.IDLE);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || status !== CharacterState.IDLE) return;

    if (isListening) {
      recognitionRef.current?.stop();
    }

    const userMsg = input.trim();
    setInput('');
    setError(null);
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setStatus(CharacterState.THINKING);

    try {
      const responseText = await askProfessorPico(userMsg);
      setMessages(prev => [...prev, { role: 'assistant', content: responseText || '...' }]);
      
      if (responseText) {
        await playResponse(responseText);
      } else {
        setStatus(CharacterState.IDLE);
      }

    } catch (err: any) {
      console.error(err);
      setError("La conexión ha fallado. Por favor, inténtelo de nuevo.");
      setStatus(CharacterState.IDLE);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center py-10 px-4 md:px-8 bg-slate-50 dark:bg-slate-950 transition-colors duration-500">
      
      <header className="mb-8 text-center">
        <h1 className="text-3xl md:text-4xl font-cartoon text-slate-800 dark:text-slate-100 tracking-tight">
          Asistente <span className="text-slate-500 dark:text-slate-400">Experto</span>
        </h1>
        <div className="h-1 w-12 bg-slate-400 dark:bg-slate-600 mx-auto mt-2 opacity-20 rounded-full" />
        <p className="text-slate-400 dark:text-slate-500 font-bold tracking-[0.4em] uppercase text-[9px] mt-3">Claridad • Precisión • Sabiduría</p>
      </header>

      <main className="w-full max-w-7xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Lado del Personaje */}
        <div className="lg:col-span-5 flex flex-col items-center sticky top-5">
          <ProfessorPico state={status} />
          
          <div className="mt-2 w-full max-w-sm">
            <div className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm px-8 py-5 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl text-center min-h-[88px] flex items-center justify-center">
              <p className="text-slate-600 dark:text-slate-300 font-medium text-lg italic transition-all duration-500">
                {status === CharacterState.IDLE && (isListening ? "Le escucho atentamente..." : "Dígame, ¿en qué puedo ayudarle?")}
                {status === CharacterState.THINKING && THINKING_PHRASES[thinkingIndex]}
                {status === CharacterState.TALKING && "Le explico con brevedad."}
                {status === CharacterState.HAPPY && "¡Qué alegría poder ayudar!"}
              </p>
            </div>
          </div>
        </div>

        {/* Chat */}
        <div className="lg:col-span-7 h-[700px] flex flex-col bg-white dark:bg-slate-900 rounded-[2.5rem] shadow-2xl border border-slate-100 dark:border-slate-800 overflow-hidden">
          
          <div 
            ref={scrollRef}
            className="flex-1 overflow-y-auto p-10 space-y-8 scroll-smooth"
          >
            {messages.length === 0 && (
              <div className="h-full flex flex-col items-center justify-center text-slate-200 dark:text-slate-800">
                <div className="w-20 h-20 bg-slate-50 dark:bg-slate-800/50 rounded-full flex items-center justify-center mb-6">
                  <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
                  </svg>
                </div>
                <h2 className="text-xl font-medium text-slate-400 dark:text-slate-600">Canal de Consulta Abierto</h2>
                <p className="text-slate-300 dark:text-slate-700 text-sm">Haga cualquier pregunta con total libertad.</p>
              </div>
            )}
            
            {messages.map((msg, idx) => (
              <div 
                key={idx} 
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-5 duration-700`}
              >
                <div 
                  className={`max-w-[85%] px-8 py-4 rounded-2xl text-lg leading-relaxed shadow-sm transition-all ${
                    msg.role === 'user' 
                      ? 'bg-slate-200 text-black rounded-tr-none border border-slate-300' 
                      : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-100 dark:border-slate-700 rounded-tl-none font-medium'
                  }`}
                >
                  {msg.content}
                </div>
              </div>
            ))}
            
            {status === CharacterState.THINKING && (
              <div className="flex justify-start">
                <div className="bg-slate-50 dark:bg-slate-800 px-6 py-4 rounded-2xl flex space-x-1.5 items-center">
                  <span className="w-1.5 h-1.5 bg-slate-400 dark:bg-slate-500 rounded-full animate-bounce" />
                  <span className="w-1.5 h-1.5 bg-slate-400 dark:bg-slate-500 rounded-full animate-bounce [animation-delay:0.2s]" />
                  <span className="w-1.5 h-1.5 bg-slate-400 dark:bg-slate-500 rounded-full animate-bounce [animation-delay:0.4s]" />
                </div>
              </div>
            )}

            {error && (
              <div className="bg-red-50 dark:bg-red-900/20 text-red-500 dark:text-red-400 p-4 rounded-2xl text-center text-sm font-bold border border-red-100 dark:border-red-900/30">
                {error}
              </div>
            )}
          </div>

          <form 
            onSubmit={handleSubmit}
            className="p-8 bg-slate-50 dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 flex items-center gap-4"
          >
            <div className="flex-1 flex items-center bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl px-4 py-1 transition-all focus-within:ring-2 focus-within:ring-slate-200 dark:focus-within:ring-slate-700">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={isListening ? "Escuchando..." : "Escriba su inquietud..."}
                disabled={status !== CharacterState.IDLE}
                className="flex-1 bg-transparent px-4 py-4 text-lg text-black dark:text-white focus:outline-none disabled:opacity-50"
              />
              <button
                type="button"
                onClick={toggleListening}
                disabled={status !== CharacterState.IDLE}
                className={`p-3 rounded-full transition-all ${
                  isListening 
                    ? 'bg-red-100 dark:bg-red-900/40 text-red-600 dark:text-red-400 animate-pulse' 
                    : 'text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700/50'
                }`}
                title="Dictar por voz"
              >
                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z"/>
                  <path d="M17 11c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z"/>
                </svg>
              </button>
            </div>
            
            <button
              type="submit"
              disabled={!input.trim() || status !== CharacterState.IDLE}
              className="bg-slate-800 dark:bg-slate-700 hover:bg-black dark:hover:bg-slate-600 text-white px-8 py-5 rounded-2xl font-bold shadow-lg transition-all active:scale-95 disabled:bg-slate-300 dark:disabled:bg-slate-800 h-full min-h-[64px]"
            >
              Consultar
            </button>
          </form>
        </div>
      </main>

      <footer className="mt-12 text-slate-300 dark:text-slate-700 text-[9px] font-bold tracking-[0.5em] uppercase">
        © 2024 Personal Expert Interface
      </footer>
    </div>
  );
};

export default App;
