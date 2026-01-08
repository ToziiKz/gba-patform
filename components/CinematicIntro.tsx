'use client'

import { useState, useRef, useEffect } from 'react'
import Image from 'next/image'
import { motion, AnimatePresence } from 'framer-motion'
import { Teko, Cinzel } from 'next/font/google'
import { Play } from 'lucide-react'

const teko = Teko({ subsets: ['latin'], weight: ['400', '600'] })
const cinzel = Cinzel({ subsets: ['latin'], weight: ['400', '700'] })

export default function CinematicIntro() {
  const [isVisible, setIsVisible] = useState(true)
  const [isChecked, setIsChecked] = useState(false)
  const audioRef = useRef<HTMLAudioElement | null>(null)

  useEffect(() => {
    const hasEntered = sessionStorage.getItem('gba_intro_seen')
    if (hasEntered) {
      setIsVisible(false)
    }
    setIsChecked(true)
  }, [])

  const handleEnter = () => {
    sessionStorage.setItem('gba_intro_seen', 'true')

    if (audioRef.current) {
        audioRef.current.volume = 1.0
        audioRef.current.play().catch(e => console.error("Erreur lecture:", e))
    }
    
    setIsVisible(false)
  }

  if (!isChecked && isVisible) return null

  return (
    <>
      <audio ref={audioRef} src="/sounds/intro.mp3" preload="auto" />

      <AnimatePresence>
        {isVisible && (
          <motion.div
            initial={{ opacity: 1 }}
            exit={{ 
                opacity: 0, 
                transition: { duration: 2.5, ease: "easeInOut" } 
            }}
            className="fixed inset-0 z-[9999] bg-[#020202] flex flex-col items-center justify-center overflow-hidden"
          >
            {/* Fond animé sombre et profond */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_rgba(0,101,189,0.08),_transparent_70%)] animate-pulse duration-[5000ms]"></div>
            
            <div className="relative z-10 flex flex-col items-center text-center px-6">
              
              {/* --- LOGO --- */}
              <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 30 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ delay: 0.3, duration: 1, ease: "easeOut" }}
                className="mb-16 flex flex-col items-center"
              >
                 <div className="relative w-48 h-48 md:w-64 md:h-64">
                    <Image 
                        src="/brand/logo.png" 
                        alt="GBA Logo"
                        fill
                        className="object-contain drop-shadow-[0_0_60px_rgba(0,101,189,0.3)]"
                        priority
                    />
                 </div>
                 
                 <p className={`${cinzel.className} text-white/50 text-xs md:text-sm uppercase tracking-[0.5em] mt-12 font-medium`}>
                   L'expérience commence ici.
                 </p>
              </motion.div>

              {/* --- BOUTON "THE MONOLITH" (Sobriété & Luxe) --- */}
              <motion.button
                onClick={handleEnter}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1, duration: 0.8 }}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="group relative px-12 py-5 md:px-16 md:py-6 border border-white/30 bg-transparent overflow-hidden transition-all duration-500 hover:border-white hover:shadow-[0_0_40px_rgba(255,255,255,0.1)]"
              >
                {/* Fond qui se remplit au survol (Blanc pur pour contraste max) */}
                <div className="absolute inset-0 bg-white translate-y-full group-hover:translate-y-0 transition-transform duration-500 ease-out"></div>

                {/* Contenu du bouton */}
                <div className="relative z-10 flex items-center gap-4">
                    <span className={`${teko.className} text-2xl md:text-3xl uppercase font-bold tracking-[0.15em] text-white group-hover:text-black transition-colors duration-500`}>
                      Découvrir l'univers
                    </span>
                    <Play 
                        size={18} 
                        fill="currentColor" 
                        className="text-white group-hover:text-black transition-colors duration-500" 
                    />
                </div>
              </motion.button>

              {/* --- TEXTE IMMERSION --- */}
              <motion.p 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 1.8 }}
                  className="text-white/20 text-[10px] uppercase tracking-widest mt-16 font-mono flex items-center gap-3"
              >
                  <span className="w-1 h-1 bg-[#0065BD] rounded-full animate-pulse"></span>
                  Activez le son. Immersion absolue.
                  <span className="w-1 h-1 bg-[#0065BD] rounded-full animate-pulse"></span>
              </motion.p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}