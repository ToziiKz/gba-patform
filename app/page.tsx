'use client'
import { useEffect, useRef,useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Zap, ArrowUpRight, ArrowRight, Instagram, Facebook, Twitter, Mail, Sparkles, Shield, Flame, Crown, Target } from 'lucide-react'
import { Teko, Inter, Cinzel } from 'next/font/google'
import { motion, useScroll, useTransform, useMotionValue, useMotionTemplate } from 'framer-motion'
import { supabase } from '@/utils/supabase'
// --- AJOUT DE L'IMPORT ICI ---
import CinematicIntro from '@/components/CinematicIntro'

// --- POLICES ---
const teko = Teko({ subsets: ['latin'], weight: ['300', '400', '500', '600', '700'] })
const inter = Inter({ subsets: ['latin'] })
const cinzel = Cinzel({ subsets: ['latin'], weight: ['400', '600', '700'] })

// --- COMPOSANT : SCROLL FILL BANNER (Version Minimaliste) ---
function ScrollFillBanner({ text }: { text: string }) {
  const containerRef = useRef(null)
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"]
  })

  // Le masque s'ouvre de 0% à 100% pendant le scroll
  const maskSize = useTransform(scrollYProgress, [0.3, 0.7], ["0%", "100%"])

  return (
    <div ref={containerRef} className="relative py-10 bg-[#020202] border-y border-white/5 flex items-center justify-center overflow-hidden">
      
      {/* Fond Glow très léger */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_rgba(0,101,189,0.08),_transparent_60%)]"></div>

      <div className="relative z-10 w-full px-4 text-center">
        
        <div className="relative inline-block">
            {/* COUCHE 1 : Outline (Contour fin) */}
            <h2 
                className={`${teko.className} text-2xl md:text-4xl font-bold uppercase tracking-widest leading-none text-transparent whitespace-nowrap`}
                style={{ WebkitTextStroke: '1px rgba(255,255,255,0.2)' }}
            >
              {text}
            </h2>

            {/* COUCHE 2 : Plein (Animation de remplissage) */}
            <motion.div 
                className="absolute inset-0 flex items-center justify-center pointer-events-none"
                style={{ 
                    clipPath: useMotionTemplate`inset(0 ${useTransform(maskSize, (val) => `${100 - parseFloat(val)}%`)} 0 0)` 
                }}
            >
                <h2 className={`${teko.className} text-2xl md:text-4xl font-bold uppercase tracking-widest leading-none text-white whitespace-nowrap drop-shadow-[0_0_10px_rgba(0,101,189,0.4)]`}>
                    {text}
                </h2>
            </motion.div>
        </div>

      </div>
    </div>
  )
}

// --- COMPOSANT : CARTE NEWS 3D ---
function NewsCard({ news, index }: { news: any, index: number }) {
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const rotateX = useTransform(y, [-100, 100], [30, -30])
  const rotateY = useTransform(x, [-100, 100], [-30, 30])

  function handleMouseMove(event: any) {
    const rect = event.currentTarget.getBoundingClientRect()
    const width = rect.width
    const height = rect.height
    const mouseX = event.clientX - rect.left
    const mouseY = event.clientY - rect.top
    const xPct = mouseX / width - 0.5
    const yPct = mouseY / height - 0.5
    x.set(xPct * 200)
    y.set(yPct * 200)
  }

  function handleMouseLeave() {
    x.set(0)
    y.set(0)
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1, duration: 0.8 }}
      viewport={{ once: true }}
      style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative group min-h-[400px] w-full rounded-2xl bg-slate-900 border border-white/10 overflow-hidden cursor-pointer"
    >
      <div className="absolute inset-0 z-0">
          <Image 
            src={news.image_url || "https://images.unsplash.com/photo-1579952363873-27f3bade9f55?q=80&w=1000&auto=format&fit=crop"} 
            alt="News" 
            fill 
            className="object-cover transition-transform duration-700 group-hover:scale-110 opacity-60 group-hover:opacity-40"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent"></div>
      </div>

      <div className="absolute inset-0 z-10 p-8 flex flex-col justify-end transform transition-transform duration-500 group-hover:translate-z-10" style={{ transform: "translateZ(20px)" }}>
        <span className="inline-block px-3 py-1 bg-[#0065BD] text-white text-[10px] font-bold uppercase tracking-widest w-fit mb-3 rounded-sm">
          {news.categorie || 'Club'}
        </span>
        <h3 className={`${teko.className} text-4xl font-bold text-white leading-[0.9] mb-3 uppercase`}>
          {news.titre}
        </h3>
        <p className="text-slate-300 text-sm line-clamp-2 mb-6 opacity-0 translate-y-4 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-500">
          {news.extrait}
        </p>
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#0065BD] group-hover:text-white transition-colors">
          Lire l'article <ArrowUpRight size={16} />
        </div>
      </div>
    </motion.div>
  )
}

// --- PAGE PRINCIPALE ---
export default function Home() {
  const [match, setMatch] = useState<any>(null)
  const [newsList, setNewsList] = useState<any[]>([])
  
  // Parallax Scroll logic
  const { scrollYProgress } = useScroll()
  const yText = useTransform(scrollYProgress, [0, 1], [0, -300]) 
  const yBg = useTransform(scrollYProgress, [0, 1], [0, -100])

  useEffect(() => {
    async function getData() {
      const nowISO = new Date().toISOString()
      const { data: matchData } = await supabase
        .from('matchs')
        .select('*')
        .gt('date_match', nowISO)
        .order('date_match', { ascending: true })
        .limit(1)
        .single()
      if (matchData) setMatch(matchData)

      const { data: newsData } = await supabase
        .from('news')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(3)
      if (newsData) setNewsList(newsData)
    }
    getData()
  }, [])

  const matchDate = match?.date_match ? new Date(match.date_match) : null
  const isMatchDateValid = !!matchDate && !Number.isNaN(matchDate.getTime())
  const matchDateLabel = isMatchDateValid
    ? matchDate.toLocaleDateString('fr-FR', { weekday: 'long', day: '2-digit', month: 'long' })
    : 'Date a confirmer'
  const matchTimeLabel = isMatchDateValid
    ? matchDate.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
    : ''

  return (
    <main className={`bg-[#020202] text-white overflow-x-hidden ${inter.className}`}>
      
      {/* --- AJOUT DE L'INTRO CINÉMATIQUE ICI --- */}
      <CinematicIntro />

{/* --- SECTION 1 : HERO (CINEMATIC VIDEO) --- */}
      <section className="relative h-[100vh] min-h-[650px] flex flex-col items-center justify-center overflow-hidden bg-[#020202]">
        
        {/* FOND VIDÉO PARALLAXE */}
        <motion.div 
            style={{ y: yBg }} 
            className="absolute -top-[10%] left-0 w-full h-[120%] z-0 pointer-events-none"
        >
             {/* VIDÉO DE FOND */}
             <video 
                autoPlay 
                loop 
                muted 
                playsInline 
                className="w-full h-full object-cover opacity-60" // Opacité réduite pour bien voir le texte
             >
                {/* Remplace par ton fichier local quand tu l'auras : /brand/hero.mp4 */}
                <source src="/brand/hero.mp4" type="video/mp4" />
                {/* Fallback image si la vidéo ne charge pas */}
                <Image 
                    src="/brand/hero.jpg" 
                    alt="Hero Fallback"
                    fill
                    className="object-cover"
                />
             </video>

             {/* --- FILTRES CINÉMATIQUES (Indispensables pour la lisibilité) --- */}
             
             {/* 1. Assombrissement global pour faire ressortir le blanc */}
             <div className="absolute inset-0 bg-black/40"></div>

             {/* 2. Dégradé bas vers haut (Fusion avec la section suivante) */}
             <div className="absolute inset-0 bg-gradient-to-t from-[#020202] via-transparent to-black/60"></div>

             {/* 3. Touches de lumière bleue GBA (Ambiance Cyber) */}
             <div className="absolute top-[10%] left-[-10%] w-[70vw] h-[70vw] bg-[#0065BD] blur-[150px] rounded-full opacity-30 mix-blend-screen animate-pulse duration-[5000ms]"></div>
             <div className="absolute bottom-[10%] right-[-10%] w-[60vw] h-[60vw] bg-[#0065BD] blur-[150px] rounded-full opacity-20 mix-blend-screen"></div>

             {/* 4. Texture "Grain" pour l'aspect film */}
             <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.07] mix-blend-overlay"></div>
             
             {/* 5. Grille tactique subtile */}
             <div className="absolute inset-0 bg-grid opacity-[0.05] mix-blend-overlay"></div>
        </motion.div>

        {/* HEADER (Reste fixe au dessus) */}
        <header className="fixed top-0 left-0 w-full z-50 px-4 py-4 transition-all duration-500">
            <div className="max-w-7xl mx-auto relative flex items-center justify-between h-16 px-6 bg-[#020202]/80 backdrop-blur-xl rounded-full border border-white/10 shadow-[0_0_20px_rgba(0,0,0,0.5)]">
                <div className="flex-1 flex justify-start">
                    <Link href="/" className={`${teko.className} text-lg md:text-xl font-medium tracking-widest text-white uppercase hover:text-[#0065BD] transition-colors leading-none pt-1`}>
                        Groupement Bruche Ackerland
                    </Link>
                </div>
                <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-full flex items-center justify-center py-2">
                      <Image src="/brand/logo.png" alt="GBA" width={60} height={60} className="h-full w-auto object-contain drop-shadow-2xl hover:scale-105 transition-transform duration-300" />
                </div>
                <div className="flex-1 flex justify-end items-center gap-6">
                    <nav className="hidden md:flex items-center gap-5 text-[11px] uppercase tracking-widest font-bold text-white/50">
                        <Link href="#" className="hover:text-white transition-colors">Le Club</Link>
                        <Link href="/boutique" className="hover:text-[#0065BD] transition-colors">Boutique</Link>
                    </nav>
                    <Link href="/login" className="bg-[#0065BD] text-white px-5 py-2 rounded-full text-[10px] md:text-xs font-bold uppercase tracking-widest shadow-lg shadow-[#0065BD]/10 hover:bg-white hover:text-[#0065BD] transition-all">
                      Accès club
                    </Link>
                </div>
            </div>
        </header>

        {/* CONTENU TEXTE HERO (Inchangé mais par dessus la vidéo) */}
        <motion.div style={{ y: yText }} className="relative z-10 flex flex-col items-center w-full px-4 mt-40 md:mt-48">
            <div className="relative w-full text-center">
                <h1 
                    className={`${teko.className} text-[11vw] md:text-[10rem] leading-[0.8] font-bold uppercase bg-clip-text text-transparent drop-shadow-[0_0_25px_rgba(0,101,189,0.7)] tracking-tight max-w-7xl relative z-20 mx-auto`}
                    style={{ backgroundImage: "url('https://grainy-gradients.vercel.app/noise.svg'), linear-gradient(to bottom, #ffffff, #ffffff, #cbd5e1)" }}
                >
                    GROUPEMENT <br/> BRUCHE ACKERLAND
                </h1>
                <h1 className={`${teko.className} absolute inset-0 text-[11vw] md:text-[10rem] leading-[0.8] font-bold uppercase text-transparent text-stroke-white tracking-tight max-w-7xl z-10 mx-auto opacity-40 translate-x-[6px] translate-y-[6px] blur-[1px]`}>
                    GROUPEMENT <br/> BRUCHE ACKERLAND
                </h1>
            </div>
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link href="#manifeste" className="group flex items-center gap-3 bg-white text-black px-6 py-3 rounded-full text-xs md:text-sm font-bold uppercase tracking-widest shadow-[0_0_25px_rgba(255,255,255,0.15)] hover:bg-[#0065BD] hover:text-white transition-all">
                    <Sparkles size={16} className="text-[#0065BD] group-hover:text-white transition-colors" />
                    Entrer dans la vision
                </Link>
                <Link href="/boutique" className="group flex items-center gap-3 border border-white/20 text-white px-6 py-3 rounded-full text-xs md:text-sm font-bold uppercase tracking-widest hover:border-white hover:bg-white/10 transition-all">
                    Porter nos couleurs <ArrowUpRight size={16} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </Link>
            </div>
        </motion.div>
      </section>

{/* --- SECTION 2 : BARRE SIGNATURE (LUXE & SOBRIÉTÉ) --- */}
      {/* Fond noir pur, bordures très fines. Pas d'animation brusque. */}
      <div
        className="relative z-20 bg-gradient-to-b from-black/40 via-black/80 to-black/40 py-10 overflow-hidden backdrop-blur-md"
        style={{
          WebkitMaskImage: "linear-gradient(to bottom, transparent, black 20%, black 80%, transparent)",
          maskImage: "linear-gradient(to bottom, transparent, black 20%, black 80%, transparent)",
        }}
      >
        {/* Effet "Reflet" très lent et subtil qui passe sur la barre (comme sur du métal brossé) */}
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full animate-[shimmer_5s_infinite] pointer-events-none"></div>

        <div className="max-w-7xl mx-auto flex items-center justify-center relative z-10 px-4">
            
            {/* Ligne décorative Gauche (Dégradé vers le centre) */}
            <div className="hidden md:block h-[1px] w-24 bg-gradient-to-r from-transparent to-white/30"></div>

            {/* Le Message Central */}
            <div className="flex flex-col md:flex-row items-center gap-2 md:gap-6 mx-6 text-center">

                {/* TITRE MAJEUR */}
                <h2 className={`${teko.className} text-2xl md:text-3xl text-white uppercase tracking-[0.15em] pt-1`}>
                    Bienvenue dans la Nouvelle Ère <span className="text-transparent bg-clip-text bg-gradient-to-r from-white to-slate-500">GBA</span>
                </h2>

            </div>

            {/* Ligne décorative Droite */}
            <div className="hidden md:block h-[1px] w-24 bg-gradient-to-l from-transparent to-white/30"></div>

        </div>
      </div>

      {/* --- SECTION 2B : MANIFESTE --- */}
      <section id="manifeste" className="relative z-10 py-28 px-4 bg-[#020202] overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <Image src="/brand/hero-bg.png" alt="GBA texture" fill className="object-cover opacity-15" />
          <div className="absolute inset-0 bg-gradient-to-b from-[#020202] via-[#020202]/70 to-black"></div>
          <div className="absolute -top-[20%] left-[-10%] w-[60vw] h-[60vw] bg-[#0065BD]/40 blur-[180px] rounded-full opacity-70 animate-[pulse-glow_14s_ease-in-out_infinite]"></div>
          <div className="absolute bottom-[-20%] right-[-15%] w-[50vw] h-[50vw] border border-white/10 rounded-full blur-[1px] opacity-40 animate-[drift_20s_ease-in-out_infinite]"></div>
        </div>

        <div className="max-w-7xl mx-auto relative z-10">
          <div className="flex items-center gap-4 mb-6">
            <span className="text-xs uppercase tracking-[0.4em] text-white/40">Manifeste</span>
            <div className="h-[1px] w-24 bg-gradient-to-r from-[#0065BD] to-transparent"></div>
          </div>

          <div className="grid md:grid-cols-2 gap-14">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              viewport={{ once: true }}
            >
              <h2 className={`${teko.className} text-6xl md:text-8xl font-bold uppercase leading-[0.85]`}>
                AMATEUR, MAIS MONUMENTAL.
              </h2>
              <p className={`${cinzel.className} text-lg md:text-xl text-slate-300 leading-relaxed mt-6`}>
                Ici, on ne joue pas pour remplir un calendrier. On joue pour faire trembler un territoire.
                GBA transforme le football amateur en rite moderne: une scene, une tribu, une memoire.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.1 }}
              viewport={{ once: true }}
              className="space-y-6"
            >
              <div className="border-l border-white/10 pl-6">
                <div className="text-[10px] uppercase tracking-[0.3em] text-white/40">01 / Terrain sacre</div>
                <p className="text-slate-300 text-sm md:text-base mt-3">
                  Chaque ligne est un serment. Chaque entree sur le terrain est une promesse faite aux notres.
                </p>
              </div>
              <div className="border-l border-white/10 pl-6">
                <div className="text-[10px] uppercase tracking-[0.3em] text-white/40">02 / Culture de feu</div>
                <p className="text-slate-300 text-sm md:text-base mt-3">
                  Le travail quotidien est notre choc silencieux. On se bat avant le coup d'envoi.
                </p>
              </div>
              <div className="border-l border-white/10 pl-6">
                <div className="text-[10px] uppercase tracking-[0.3em] text-white/40">03 / Impact humain</div>
                <p className="text-slate-300 text-sm md:text-base mt-3">
                  Former des hommes et des femmes, pas seulement des joueurs. L'impact dure bien au-dela du match.
                </p>
              </div>
            </motion.div>
          </div>

          <div className="mt-14 grid md:grid-cols-3 gap-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
              className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/5 p-6"
            >
              <div className="absolute inset-0 bg-gradient-to-b from-white/10 to-transparent opacity-60"></div>
              <div className="relative z-10">
                <div className="flex items-center justify-between mb-6">
                  <span className="text-[10px] uppercase tracking-[0.3em] text-white/50">Pilier I</span>
                  <Shield size={20} className="text-[#0065BD]" />
                </div>
                <h3 className={`${teko.className} text-3xl uppercase mb-3`}>Identite</h3>
                <p className="text-slate-300 text-sm leading-relaxed">
                  Un blason, une voix, un territoire a proteger. Notre base est innegociable.
                </p>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              viewport={{ once: true }}
              className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/5 p-6"
            >
              <div className="absolute inset-0 bg-gradient-to-b from-white/10 to-transparent opacity-60"></div>
              <div className="relative z-10">
                <div className="flex items-center justify-between mb-6">
                  <span className="text-[10px] uppercase tracking-[0.3em] text-white/50">Pilier II</span>
                  <Flame size={20} className="text-[#0065BD]" />
                </div>
                <h3 className={`${teko.className} text-3xl uppercase mb-3`}>Ferveur</h3>
                <p className="text-slate-300 text-sm leading-relaxed">
                  L'entrainement devient rituel. Le match devient un choc. L'energie est notre signature.
                </p>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              viewport={{ once: true }}
              className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/5 p-6"
            >
              <div className="absolute inset-0 bg-gradient-to-b from-white/10 to-transparent opacity-60"></div>
              <div className="relative z-10">
                <div className="flex items-center justify-between mb-6">
                  <span className="text-[10px] uppercase tracking-[0.3em] text-white/50">Pilier III</span>
                  <Crown size={20} className="text-[#0065BD]" />
                </div>
                <h3 className={`${teko.className} text-3xl uppercase mb-3`}>Excellence</h3>
                <p className="text-slate-300 text-sm leading-relaxed">
                  Chaque geste eleve le standard du groupe. On ne negocie jamais avec la mediocrite.
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* --- SECTION SCROLL FILL --- */}
<ScrollFillBanner text="FORGER LE CARACTÈRE • RÉVÉLER LE TALENT" />

      {/* --- SECTION 2C : PROCHAIN CHOC (STADIUM VIBE) --- */}
      <section className="relative z-10 py-24 px-4 bg-[#020202] overflow-hidden">
        
        {/* FOND STADE PREMIUM */}
        <div className="absolute inset-0 pointer-events-none z-0">
            {/* IMAGE LOCALE : J'ai augmenté l'opacité à 40% pour qu'on la voie mieux */}
            <Image 
                src="/brand/stade.png" 
                alt="Stadium Atmosphere"
                fill
                className="object-cover opacity-40 grayscale scale-105"
            />
            {/* FILTRE : J'ai réduit un peu l'opacité du dégradé central (70% au lieu de 85%) */}
            <div className="absolute inset-0 bg-gradient-to-b from-[#020202] via-[#020202]/70 to-[#020202]"></div>
            {/* Vignette forte pour assombrir les bords */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_transparent_10%,_#020202_90%)]"></div>
            {/* Touche de bleu GBA subtile au centre */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80vw] h-[80vw] bg-[#0065BD]/10 blur-[200px] rounded-full opacity-60"></div>
        </div>

        <div className="max-w-7xl mx-auto relative z-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div>
              <span className="text-[#0065BD] text-xs uppercase tracking-[0.4em] font-bold">Prochain choc</span>
              <h2 className={`${teko.className} text-5xl md:text-7xl font-bold uppercase leading-[0.9] text-white drop-shadow-xl`}>
                Le rendez-vous
              </h2>
            </div>
            <div className="hidden md:flex items-center gap-3 text-xs uppercase tracking-widest text-white/50">
              <Target size={16} className="text-[#0065BD]" />
              Destination: victoire
            </div>
          </div>

          <div className="grid md:grid-cols-[1fr_auto_1fr] gap-8 items-center">
            
            {/* ÉQUIPE DOMICILE */}
            <div className="relative group rounded-2xl border border-white/10 bg-black/50 p-8 overflow-hidden backdrop-blur-md transition-all hover:border-[#0065BD]/50 hover:bg-black/70">
              <div className="absolute inset-0 bg-gradient-to-b from-white/5 to-transparent opacity-50"></div>
              <div className="relative z-10">
                <div className="text-[10px] uppercase tracking-[0.3em] text-white/50 mb-2 font-bold">Domicile</div>
                <div className={`${teko.className} text-5xl md:text-7xl uppercase text-white leading-none`}>
                  {match?.equipe_dom || 'GBA'}
                </div>
              </div>
            </div>

            {/* VS CENTRAL */}
            <div className="flex flex-col items-center justify-center">
                <div className={`${teko.className} text-6xl md:text-8xl text-transparent bg-clip-text bg-gradient-to-b from-white to-slate-500 drop-shadow-[0_0_30px_rgba(0,101,189,0.6)]`}>
                VS
                </div>
            </div>

            {/* ÉQUIPE EXTÉRIEURE */}
            <div className="relative group rounded-2xl border border-white/10 bg-black/50 p-8 overflow-hidden backdrop-blur-md transition-all hover:border-white/30 hover:bg-black/70">
              <div className="absolute inset-0 bg-gradient-to-b from-white/5 to-transparent opacity-50"></div>
              <div className="relative z-10 text-right">
                <div className="text-[10px] uppercase tracking-[0.3em] text-white/50 mb-2 font-bold">Extérieur</div>
                <div className={`${teko.className} text-5xl md:text-7xl uppercase text-white leading-none`}>
                  {match?.equipe_ext || 'Adversaire'}
                </div>
              </div>
            </div>
          </div>

          {/* DÉTAILS DU MATCH (Barre du bas) */}
          <div className="mt-12 grid md:grid-cols-3 gap-px bg-white/20 rounded-xl overflow-hidden border border-white/10 shadow-2xl">
            <div className="bg-black/70 backdrop-blur-xl p-6 flex flex-col items-center text-center hover:bg-[#0065BD]/20 transition-colors group">
              <span className="text-[9px] uppercase tracking-[0.3em] text-white/50 mb-3 font-bold group-hover:text-white/70">Date</span>
              <span className={`${cinzel.className} text-xl text-white font-bold capitalize`}>
                {matchDateLabel}
              </span>
              <span className="text-sm text-[#0065BD] font-bold mt-1">{matchTimeLabel}</span>
            </div>
            <div className="bg-black/70 backdrop-blur-xl p-6 flex flex-col items-center text-center hover:bg-[#0065BD]/20 transition-colors group border-x border-white/5">
              <span className="text-[9px] uppercase tracking-[0.3em] text-white/50 mb-3 font-bold group-hover:text-white/70">Compétition</span>
              <span className={`${cinzel.className} text-xl text-white font-bold`}>
                {match?.competition || 'Non défini'}
              </span>
            </div>
            <div className="bg-black/70 backdrop-blur-xl p-6 flex flex-col items-center text-center hover:bg-[#0065BD]/20 transition-colors group">
              <span className="text-[9px] uppercase tracking-[0.3em] text-white/50 mb-3 font-bold group-hover:text-white/70">Stade</span>
              <span className={`${cinzel.className} text-xl text-white font-bold`}>
                {match?.lieu || 'Non défini'}
              </span>
            </div>
          </div>

        </div>
      </section>

      {/* --- SECTION 3 : ACTUALITÉS --- */}
      <section className="relative z-10 py-24 px-4 bg-[#020202]">
        {/* Fond subtil bruit */}
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.03] pointer-events-none"></div>
        
        <div className="max-w-7xl mx-auto relative z-10">
            {/* Header de section */}
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
                <div>
                    <span className="text-[#0065BD] font-bold tracking-widest uppercase text-xs md:text-sm mb-2 block">
                        Dernières Mises à Jour
                    </span>
                    <h2 className={`${teko.className} text-5xl md:text-7xl font-bold text-white uppercase leading-[0.85]`}>
                        L'ACTUALITÉ DU <br/> 
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#0065BD] to-cyan-400">GROUPEMENT</span>
                    </h2>
                </div>
                
                <Link href="/dashboard/news" className="group flex items-center gap-3 text-xs font-bold uppercase tracking-widest text-slate-400 hover:text-white transition-colors border-b border-transparent hover:border-white pb-1">
                    Toutes les news 
                    <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                </Link>
            </div>

            {/* GRILLE DES NEWS */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {newsList.length > 0 ? (
                    newsList.map((news, i) => (
                        <NewsCard key={news.id} news={news} index={i} />
                    ))
                ) : (
                    // Placeholder si pas de news
                    <div className="col-span-full flex flex-col items-center justify-center py-32 border border-dashed border-white/10 rounded-2xl bg-white/5">
                        <Zap size={48} className="text-slate-600 mb-4 opacity-50" />
                        <p className={`${teko.className} text-3xl text-slate-500 uppercase tracking-wide`}>
                            Aucune actualité publiée
                        </p>
                        <p className="text-slate-600 text-sm mt-2">
                            Connectez-vous à l'intranet pour publier le premier article.
                        </p>
                    </div>
                )}
            </div>
        </div>
      </section>

      {/* --- SECTION 4 : APPEL --- */}
      <section className="relative z-10 py-24 px-4 bg-[#020202] overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_left,_rgba(0,101,189,0.25),_transparent_60%)]"></div>
        <div className="absolute inset-0 bg-grid opacity-[0.05]"></div>
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-white/5 via-black to-black p-10 md:p-14">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(0,101,189,0.3),_transparent_60%)]"></div>
            <div className="absolute -right-10 -top-10 w-[35vw] h-[35vw] bg-[#0065BD]/20 blur-[160px] rounded-full animate-[pulse-glow_12s_ease-in-out_infinite]"></div>
            <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-10">
              <div>
                <span className="text-xs uppercase tracking-[0.4em] text-white/50">Le serment</span>
                <h2 className={`${teko.className} text-5xl md:text-7xl uppercase leading-[0.9] mt-3`}>
                  Entrez dans la legende
                </h2>
                <p className={`${cinzel.className} text-lg text-slate-300 mt-4 max-w-xl`}>
                  Supporters, benevoles, joueurs: prenez part a l'histoire. Le terrain vous attend.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link href="/boutique" className="group inline-flex items-center justify-center gap-3 bg-[#0065BD] text-white px-6 py-3 rounded-full text-xs md:text-sm font-bold uppercase tracking-widest shadow-[0_0_30px_rgba(0,101,189,0.35)] hover:bg-white hover:text-[#0065BD] transition-all">
                  Porter le maillot <ArrowUpRight size={16} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </Link>
                <Link href="/login" className="inline-flex items-center justify-center gap-3 border border-white/20 text-white px-6 py-3 rounded-full text-xs md:text-sm font-bold uppercase tracking-widest hover:border-white hover:bg-white/10 transition-all">
                  Accès club
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* --- FOOTER --- */}
      <footer className="relative z-50 bg-black py-24 px-6 border-t border-white/10">
         <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between gap-12">
            <div className="max-w-sm">
                <div className="flex items-center gap-3 mb-6">
                    <Image src="/brand/logo.png" alt="GBA" width={50} height={50} className="w-12 h-12 grayscale hover:grayscale-0 transition-all" />
                    <span className={`${teko.className} text-4xl font-bold`}>GBA</span>
                </div>
                <p className="text-slate-500 leading-relaxed">
                    Plus qu'un club, une institution. Former les hommes et les femmes de demain à travers les valeurs du sport.
                </p>
            </div>
            <div className="grid grid-cols-2 gap-12">
                <div>
                    <h4 className="font-bold uppercase tracking-widest text-xs mb-6 text-white">Club</h4>
                    <ul className="space-y-4 text-slate-500 text-sm">
                        <li className="hover:text-[#0065BD] transition-colors cursor-pointer">Histoire</li>
                        <li className="hover:text-[#0065BD] transition-colors cursor-pointer">Organigramme</li>
                        <li className="hover:text-[#0065BD] transition-colors cursor-pointer">Installations</li>
                        <li className="hover:text-[#0065BD] transition-colors cursor-pointer">Contact</li>
                    </ul>
                </div>
                <div>
                    <h4 className="font-bold uppercase tracking-widest text-xs mb-6 text-white">Sportif</h4>
                    <ul className="space-y-4 text-slate-500 text-sm">
                        <li className="hover:text-[#0065BD] transition-colors cursor-pointer">Équipes</li>
                        <li className="hover:text-[#0065BD] transition-colors cursor-pointer">Résultats</li>
                        <li className="hover:text-[#0065BD] transition-colors cursor-pointer">Tournois</li>
                        <li className="hover:text-[#0065BD] transition-colors cursor-pointer">Boutique</li>
                    </ul>
                </div>
            </div>
            <div>
                <h4 className="font-bold uppercase tracking-widest text-xs mb-6 text-white">Restez Connectés</h4>
                <div className="flex gap-4 mb-8">
                    <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-[#0065BD] transition-colors cursor-pointer"><Instagram size={18}/></div>
                    <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-[#0065BD] transition-colors cursor-pointer"><Facebook size={18}/></div>
                    <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-[#0065BD] transition-colors cursor-pointer"><Twitter size={18}/></div>
                    <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-[#0065BD] transition-colors cursor-pointer"><Mail size={18}/></div>
                </div>
                <div className="text-[10px] text-slate-600 uppercase tracking-widest">
                    © 2025 GBA Connect Pro. All rights reserved.
                </div>
            </div>
         </div>
      </footer>

    </main>
  )
}