
import React, { useEffect, useState } from 'react';
import { CharacterState } from '../types';

interface ProfessorPicoProps {
  state: CharacterState;
}

const ProfessorPico: React.FC<ProfessorPicoProps> = ({ state }) => {
  const isThinking = state === CharacterState.THINKING;
  const isTalking = state === CharacterState.TALKING;
  const isHappy = state === CharacterState.HAPPY;
  const [blink, setBlink] = useState(false);
  const [gestureVariant, setGestureVariant] = useState(0); // 0: standard, 1: slight, 2: wide

  // Simulación de parpadeo natural
  useEffect(() => {
    const blinkInterval = setInterval(() => {
      setBlink(true);
      setTimeout(() => setBlink(false), 150);
    }, 4000 + Math.random() * 3000);
    return () => clearInterval(blinkInterval);
  }, []);

  // Variación aleatoria de gestos durante el habla
  useEffect(() => {
    if (isTalking) {
      const interval = setInterval(() => {
        setGestureVariant(Math.floor(Math.random() * 3));
      }, 1500);
      return () => clearInterval(interval);
    } else {
      setGestureVariant(0);
    }
  }, [isTalking]);

  const getGestureClass = (side: 'left' | 'right') => {
    if (!isTalking) return "";
    const variants = {
      left: ["animate-gesture-left", "animate-gesture-left-slight", "animate-gesture-left-wide"],
      right: ["animate-gesture-right", "animate-gesture-right-slight", "animate-gesture-right-wide"]
    };
    return variants[side][gestureVariant];
  };

  return (
    <div className="relative w-full h-[550px] flex items-center justify-center overflow-visible group cursor-default">
      {/* Iluminación de ambiente dinámica */}
      <div className={`absolute w-[450px] h-[450px] rounded-full blur-[100px] transition-all duration-1000 ${
        isThinking ? 'bg-amber-100/20' : 
        isTalking ? 'bg-blue-200/30' : 
        isHappy ? 'bg-yellow-300/30' :
        'bg-slate-200/10'
      } group-hover:scale-110 group-hover:opacity-40`} />

      <svg 
        viewBox="0 0 240 400" 
        className="h-full w-auto relative z-10 drop-shadow-2xl overflow-visible transition-transform duration-700 ease-in-out group-hover:-translate-y-4 group-hover:scale-[1.02]"
      >
        <style>
          {`
            @keyframes thoughtFloat {
              0% { transform: translateY(0) scale(0.8); opacity: 0; }
              20% { opacity: 0.6; }
              80% { opacity: 0.4; }
              100% { transform: translateY(-20px) scale(1.1); opacity: 0; }
            }
            .thought-bubble {
              animation: thoughtFloat 2s ease-in-out infinite;
            }
            .bubble-1 { animation-delay: 0s; }
            .bubble-2 { animation-delay: 0.6s; }
            .bubble-3 { animation-delay: 1.2s; }

            @keyframes mouthSpeak {
              0%, 100% { transform: scaleY(0.2); }
              50% { transform: scaleY(1.2); }
            }
            .animate-speak {
              animation: mouthSpeak 0.2s infinite;
              transform-origin: 120px 105px;
            }

            /* GESTOS VARIACIONES */
            @keyframes gestureLeft {
              0%, 100% { transform: rotate(0deg); }
              50% { transform: rotate(-5deg); }
            }
            @keyframes gestureLeftSlight {
              0%, 100% { transform: rotate(0deg); }
              50% { transform: rotate(-2deg); }
            }
            @keyframes gestureLeftWide {
              0%, 100% { transform: rotate(0deg); }
              50% { transform: rotate(-9deg); }
            }

            @keyframes gestureRight {
              0%, 100% { transform: rotate(0deg); }
              50% { transform: rotate(8deg); }
            }
            @keyframes gestureRightSlight {
              0%, 100% { transform: rotate(0deg); }
              50% { transform: rotate(4deg); }
            }
            @keyframes gestureRightWide {
              0%, 100% { transform: rotate(0deg); }
              50% { transform: rotate(14deg); }
            }

            .animate-gesture-left { animation: gestureLeft 1.5s ease-in-out infinite; transform-origin: 65px 170px; }
            .animate-gesture-left-slight { animation: gestureLeftSlight 2s ease-in-out infinite; transform-origin: 65px 170px; }
            .animate-gesture-left-wide { animation: gestureLeftWide 1.2s ease-in-out infinite; transform-origin: 65px 170px; }

            .animate-gesture-right { animation: gestureRight 1.2s ease-in-out infinite; transform-origin: 175px 170px; }
            .animate-gesture-right-slight { animation: gestureRightSlight 1.8s ease-in-out infinite; transform-origin: 175px 170px; }
            .animate-gesture-right-wide { animation: gestureRightWide 1s ease-in-out infinite; transform-origin: 175px 170px; }

            @keyframes happyBounce {
              0%, 100% { transform: translateY(0); }
              50% { transform: translateY(-12px); }
            }
            .animate-happy {
              animation: happyBounce 0.5s ease-in-out infinite;
            }

            @keyframes sparkleScale {
              0%, 100% { transform: scale(0) rotate(0deg); opacity: 0; }
              50% { transform: scale(1) rotate(90deg); opacity: 1; }
            }
            .sparkle {
              animation: sparkleScale 0.8s ease-in-out infinite;
              fill: #fcd34d;
            }
          `}
        </style>
        <defs>
          <linearGradient id="skinTone" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#f7d7bc" />
            <stop offset="100%" stopColor="#efc4a1" />
          </linearGradient>
          <linearGradient id="sweaterGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#475569" />
            <stop offset="100%" stopColor="#1e293b" />
          </linearGradient>
          <linearGradient id="shirtGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="100%" stopColor="#f1f5f9" />
          </linearGradient>
        </defs>

        {/* SOMBRA BASE */}
        <ellipse cx="120" cy="380" rx="70" ry="10" fill="#000" opacity="0.08" className="transition-all duration-700 group-hover:scale-90 group-hover:opacity-5" />

        {/* EFECTO DE DESTELLES (HAPPY) */}
        {isHappy && (
          <g id="happy-effects">
            <path d="M40,100 L42,105 L47,105 L43,108 L45,113 L40,110 L35,113 L37,108 L33,105 L38,105 Z" className="sparkle" style={{ animationDelay: '0s' }} />
            <path d="M200,80 L202,85 L207,85 L203,88 L205,93 L200,90 L195,93 L197,88 L193,85 L198,85 Z" className="sparkle" style={{ animationDelay: '0.2s' }} />
            <path d="M180,150 L182,155 L187,155 L183,158 L185,163 L180,160 L175,163 L177,158 L173,155 L178,155 Z" className="sparkle" style={{ animationDelay: '0.4s' }} />
          </g>
        )}

        {/* EFECTO DE PENSAMIENTO (THINKING) */}
        {isThinking && (
          <g id="thought-effects">
            <circle cx="160" cy="50" r="4" fill="white" className="thought-bubble bubble-1" opacity="0.6" />
            <circle cx="175" cy="35" r="7" fill="white" className="thought-bubble bubble-2" opacity="0.6" />
            <circle cx="195" cy="20" r="10" fill="white" className="thought-bubble bubble-3" opacity="0.6" />
            <circle cx="85" cy="40" r="2" fill="#fbbf24" className="animate-ping" opacity="0.4" />
            <circle cx="155" cy="30" r="1.5" fill="#fbbf24" className="animate-ping [animation-delay:0.5s]" opacity="0.4" />
          </g>
        )}

        {/* CUERPO */}
        <g id="body-structure" className={isTalking ? "" : isHappy ? "animate-happy" : "animate-pulse"} style={{ animationDuration: isHappy ? '0.5s' : '5s' }}>
          
          {/* TORSO MEDIO */}
          <g id="torso" transform={isTalking ? 'translate(0, -2)' : 'translate(0, 0)'} className="transition-transform duration-500">
            <path d="M100,130 L140,130 L145,160 L95,160 Z" fill="url(#shirtGrad)" />
            <path d="M105,130 L120,150 L135,130" fill="none" stroke="#e2e8f0" strokeWidth="1.5" />
            
            <path 
              d="M100,130 Q70,130 55,170 L50,330 Q50,370 120,370 Q190,370 190,330 L185,170 Q170,130 140,130 L140,155 L120,180 L100,155 Z" 
              fill="url(#sweaterGrad)" 
            />
            
            <path d="M65,220 Q80,230 100,225" fill="none" stroke="#ffffff" opacity="0.05" strokeWidth="2" />
            <path d="M175,240 Q160,250 140,245" fill="none" stroke="#000000" opacity="0.1" strokeWidth="2" />
          </g>

          {/* BRAZOS */}
          <g id="arms">
            <g className={getGestureClass('left')}>
              <path d="M55,170 Q35,220 45,300" fill="none" stroke="url(#sweaterGrad)" strokeWidth="18" strokeLinecap="round" />
              <circle cx="45" cy="315" r="10" fill="url(#skinTone)" />
            </g>
            
            <g className={getGestureClass('right')}>
              <path 
                d={isTalking || isHappy ? "M185,170 Q215,220 200,280" : "M185,170 Q205,220 195,300"} 
                fill="none" 
                stroke="url(#sweaterGrad)" 
                strokeWidth="18" 
                strokeLinecap="round" 
                className="transition-all duration-700"
              />
              <circle 
                cx={isTalking || isHappy ? 200 : 195} 
                cy={isTalking || isHappy ? 295 : 315} 
                r="10" 
                fill="url(#skinTone)" 
                className="transition-all duration-700"
              />
            </g>
          </g>

          {/* CABEZA */}
          <g id="head" transform={isThinking ? 'rotate(3, 120, 100)' : 'rotate(0, 120, 100)'} className="transition-transform duration-700">
            <path d="M108,110 L132,110 L135,135 L105,135 Z" fill="#efc4a1" />
            
            <path 
              d="M95,65 Q95,30 120,30 Q145,30 145,65 L145,95 Q145,120 120,120 Q95,120 95,95 Z" 
              fill="url(#skinTone)" 
              stroke="#d4a373" 
              strokeWidth="0.5" 
            />
            
            <path d="M92,65 Q92,28 120,26 Q148,28 148,65 Q155,60 152,50 Q145,22 120,22 Q95,22 88,50 Q85,60 92,65 Z" fill="#334155" />

            {/* OJOS */}
            <g id="eyes-group">
              <ellipse cx="110" cy="72" rx="6" ry="3.5" fill="white" />
              {!blink ? (
                <>
                  <circle cx="110" cy="72" r="3" fill="#3d2b1f" />
                  <circle cx="109" cy="70.5" r="1" fill="white" opacity="0.6" />
                </>
              ) : (
                <path d="M105,72 L115,72" stroke="#d4a373" strokeWidth="1.5" strokeLinecap="round" />
              )}
              
              <ellipse cx="130" cy="72" rx="6" ry="3.5" fill="white" />
              {!blink ? (
                <>
                  <circle cx="130" cy="72" r="3" fill="#3d2b1f" />
                  <circle cx="129" cy="70.5" r="1" fill="white" opacity="0.6" />
                </>
              ) : (
                <path d="M125,72 L135,72" stroke="#d4a373" strokeWidth="1.5" strokeLinecap="round" />
              )}
            </g>

            <rect x="102" y="65" rx="3" width="16" height="14" fill="none" stroke="#1e293b" strokeWidth="0.8" opacity="0.7" />
            <rect x="122" y="65" rx="3" width="16" height="14" fill="none" stroke="#1e293b" strokeWidth="0.8" opacity="0.7" />
            <path d="M118,72 L122,72" stroke="#1e293b" strokeWidth="0.8" opacity="0.7" />

            <path d="M120,82 Q120,92 124,92" fill="none" stroke="#d4a373" strokeWidth="1.2" strokeLinecap="round" />

            {/* BOCA DINÁMICA */}
            {isTalking ? (
              <ellipse cx="120" cy="105" rx="6" ry="4" fill="#991b1b" className="animate-speak" />
            ) : isHappy ? (
              <path d="M112,105 Q120,118 128,105" fill="none" stroke="#991b1b" strokeWidth="2.5" strokeLinecap="round" />
            ) : (
              <path d="M115,106 Q120,108 125,106" fill="none" stroke="#d4a373" strokeWidth="1.2" strokeLinecap="round" />
            )}
            
            <path d="M105,62 Q110,58 115,62" fill="none" stroke="#334155" strokeWidth="1.2" opacity="0.8" />
            <path d="M125,62 Q130,58 135,62" fill="none" stroke="#334155" strokeWidth="1.2" opacity="0.8" />
          </g>
        </g>
      </svg>
    </div>
  );
};

export default ProfessorPico;
