import React, { useState, useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { 
  Music, Calendar, Mail, User, Play, Disc, MapPin, 
  Instagram, Facebook, Twitter, ChevronRight, Lock, 
  LayoutDashboard, Users, ListMusic, Settings, Check, 
  X, MessageSquare, Send, Mic, Volume2, Download, Menu,
  ArrowRight, Bell, AlertCircle
} from 'lucide-react';
import { GoogleGenAI } from "@google/genai";

// --- Types & Data ---

type BookingStatus = 'Nuova' | 'Accettata' | 'Rifiutata' | 'In Corso' | 'Pagata';

interface Booking {
  id: string;
  clientName: string;
  email: string;
  date: string;
  eventType: string;
  budget: string;
  status: BookingStatus;
  notes: string;
  location: string;
}

interface Event {
  id: string;
  date: string;
  venue: string;
  city: string;
  type: string;
}

// DATA PULITA - NESSUN ESEMPIO
const INITIAL_BOOKINGS: Booking[] = [];
const UPCOMING_EVENTS: Event[] = [];

// --- AI Assistant Component ---

const AIAssistant = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<{role: 'user'|'model', text: string}[]>([
    { role: 'model', text: "Hey! Sono l'assistente virtuale di RizzoMusic. Info su date, prezzi o musica? Chiedi pure." }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(scrollToBottom, [messages, isOpen]);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMsg = input;
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setInput('');
    setLoading(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const systemInstruction = `Sei l'assistente virtuale del DJ RizzoMusic. 
      Tono: Cool, sintetico, professionale ma da "clubber". Usa gergo musicale leggero.
      
      Info RizzoMusic:
      - Generi: Tech House, Melodic Techno, Commercial (se richiesto), Revival.
      - Vibe: Energetico, Elegante.
      - Booking: Rimanda sempre al form nella pagina "Book".
      
      Obiettivo: Portare l'utente a chiedere un preventivo o ascoltare i mix.
      NON inventare prezzi. Dì che variano in base all'evento.`;

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: [
            ...messages.map(m => ({ role: m.role, parts: [{ text: m.text }] })),
            { role: 'user', parts: [{ text: userMsg }] }
        ],
        config: { systemInstruction }
      });

      const text = response.text;
      setMessages(prev => [...prev, { role: 'model', text: text || "Errore di connessione. Riprova più tardi." }]);
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { role: 'model', text: "Server occupato. Scrivici una mail!" }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 z-50 bg-neon text-black p-4 shadow-[0_0_20px_rgba(204,255,0,0.4)] transition-all hover:scale-110 hover:rotate-3 flex items-center gap-2 font-bold"
        style={{clipPath: 'polygon(10% 0, 100% 0, 100% 90%, 90% 100%, 0 100%, 0 10%)'}}
      >
        {isOpen ? <X size={24} /> : <MessageSquare size={24} />}
      </button>

      {isOpen && (
        <div className="fixed bottom-24 right-6 z-50 w-[90vw] md:w-[380px] bg-black border border-white/10 shadow-2xl flex flex-col h-[500px]">
          <div className="p-4 bg-zinc-900 border-b border-white/5 flex justify-between items-center">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-neon rounded-full animate-pulse"></div>
              <h3 className="font-bold text-white font-display tracking-wider">AI MANAGER</h3>
            </div>
          </div>
          
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-black/90">
            {messages.map((msg, idx) => (
              <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] p-3 text-sm border ${
                  msg.role === 'user' 
                    ? 'bg-white/10 border-white/20 text-white' 
                    : 'bg-neon/10 border-neon/30 text-gray-200'
                }`}>
                  {msg.text}
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          <div className="p-4 border-t border-white/10 bg-zinc-950">
            <div className="flex gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder="Scrivi qui..."
                className="flex-1 bg-black border border-white/20 text-white px-4 py-2 focus:outline-none focus:border-neon font-mono text-sm"
                disabled={loading}
              />
              <button 
                onClick={handleSend}
                disabled={loading}
                className="bg-white/10 hover:bg-neon hover:text-black text-white p-2 transition-colors disabled:opacity-50 border border-white/20"
              >
                <Send size={20} />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

// --- Sub-Components ---

const Navbar = ({ setPage, currentPage }: { setPage: (p: string) => void, currentPage: string }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const links = [
    { id: 'home', label: 'Home' },
    { id: 'about', label: 'Bio' },
    { id: 'music', label: 'Music' },
    { id: 'events', label: 'Tour' },
    { id: 'booking', label: 'Book Now' },
  ];

  return (
    <nav className="fixed top-0 w-full z-40 mix-blend-difference text-white">
      <div className="container mx-auto px-6 py-6 flex justify-between items-center">
        <div 
            className="text-3xl font-bold font-display tracking-tighter cursor-pointer hover:text-neon transition-colors" 
            onClick={() => setPage('home')}
        >
          RIZZO<span className="text-neon">.</span>MUSIC
        </div>
        
        {/* Desktop Menu */}
        <div className="hidden md:flex items-center gap-10">
          {links.map(link => (
            <button 
              key={link.id}
              onClick={() => setPage(link.id)}
              className={`text-sm font-bold tracking-widest uppercase transition-all hover:text-neon ${
                currentPage === link.id ? 'text-neon border-b-2 border-neon' : 'text-gray-300'
              }`}
            >
              {link.label}
            </button>
          ))}
           <button 
              onClick={() => setPage('login')}
              className="text-gray-500 hover:text-white transition-colors"
            >
              <Lock size={16} />
            </button>
        </div>

        {/* Mobile Menu Button */}
        <button className="md:hidden text-white" onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen ? <X /> : <Menu />}
        </button>
      </div>

      {/* Mobile Menu Dropdown */}
      {menuOpen && (
        <div className="md:hidden fixed inset-0 bg-black z-50 flex flex-col items-center justify-center gap-8">
            <button className="absolute top-6 right-6" onClick={() => setMenuOpen(false)}><X size={32}/></button>
           {links.map(link => (
            <button 
              key={link.id}
              onClick={() => { setPage(link.id); setMenuOpen(false); }}
              className={`text-3xl font-display font-bold uppercase ${
                currentPage === link.id ? 'text-neon' : 'text-white'
              }`}
            >
              {link.label}
            </button>
          ))}
          <button onClick={() => { setPage('login'); setMenuOpen(false); }} className="mt-8 text-gray-500 text-sm uppercase tracking-widest">Admin Area</button>
        </div>
      )}
    </nav>
  );
};

const Hero = ({ setPage }: { setPage: (p: string) => void }) => (
  <section className="min-h-screen flex items-center justify-center relative overflow-hidden bg-dark">
    {/* Dynamic Background */}
    <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1574169208507-84376144848b?q=80&w=2679&auto=format&fit=crop')] bg-cover bg-center opacity-30 grayscale contrast-125"></div>
    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-transparent"></div>
    <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_50%_50%,rgba(204,255,0,0.1),transparent_70%)]"></div>

    <div className="container mx-auto px-6 relative z-10">
      <div className="max-w-4xl">
        <p className="text-neon font-mono mb-4 tracking-widest">EST. 2014 • ROME, IT</p>
        <h1 className="text-6xl md:text-9xl font-bold mb-8 text-white leading-[0.9] font-display">
          PURE<br/>
          <span className="outline-text text-transparent bg-clip-text bg-gradient-to-r from-gray-500 to-white" style={{WebkitTextStroke: '1px white'}}>ENERGY</span><br/>
          SOUND.
        </h1>
        
        <div className="flex flex-col md:flex-row gap-6 mt-12">
          <button 
            onClick={() => setPage('booking')} 
            className="bg-neon text-black px-10 py-5 font-bold text-lg hover:bg-white transition-colors flex items-center gap-3"
            style={{clipPath: 'polygon(10% 0, 100% 0, 100% 80%, 90% 100%, 0 100%, 0 20%)'}}
          >
            BOOK A GIG <ArrowRight size={20}/>
          </button>
          <button 
            onClick={() => setPage('music')} 
            className="border border-white/30 hover:border-neon hover:text-neon text-white px-10 py-5 font-bold text-lg transition-all backdrop-blur-sm flex items-center gap-3"
          >
            LATEST MIX <Play size={20}/>
          </button>
        </div>
      </div>
    </div>
  </section>
);

const About = () => (
  <section className="py-32 bg-black text-white relative">
    <div className="container mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
            <div className="relative">
                <div className="absolute -inset-4 bg-neon/20 blur-2xl rounded-full"></div>
                <img 
                    src="https://images.unsplash.com/photo-1598387993441-a364f854c3e1?q=80&w=2676&auto=format&fit=crop" 
                    alt="DJ Rizzo" 
                    className="relative z-10 grayscale contrast-125 hover:grayscale-0 transition-all duration-700" 
                />
                <div className="absolute bottom-0 right-0 bg-black border border-neon p-6 max-w-xs hidden md:block transform translate-x-10 translate-y-10">
                    <p className="text-neon font-mono text-xs mb-2">CURRENT OBSESSION</p>
                    <p className="font-bold text-white">Melodic Techno & Deep House Grooves</p>
                </div>
            </div>
            
            <div className="space-y-8">
                <h2 className="text-5xl md:text-7xl font-display font-bold leading-tight">
                    BEYOND THE <span className="text-neon">BEAT</span>
                </h2>
                <p className="text-gray-400 text-lg leading-relaxed">
                    RizzoMusic non è solo un DJ set, è un viaggio sonoro. Dalle warehouse underground di Roma ai palchi internazionali, il mio obiettivo è connettere le persone attraverso la frequenza.
                </p>
                
                <div className="grid grid-cols-2 gap-8 pt-8 border-t border-white/10">
                    <div>
                        <h4 className="text-3xl font-bold text-white mb-1">10+</h4>
                        <p className="text-sm text-gray-500 uppercase tracking-widest">Years Experience</p>
                    </div>
                    <div>
                        <h4 className="text-3xl font-bold text-white mb-1">500+</h4>
                        <p className="text-sm text-gray-500 uppercase tracking-widest">Events Rocked</p>
                    </div>
                </div>
            </div>
        </div>
    </div>
  </section>
);

const MusicSection = () => (
  <section className="py-32 bg-surface relative overflow-hidden">
      <div className="absolute top-0 right-0 w-1/3 h-full bg-neon/5 blur-[100px]"></div>
    <div className="container mx-auto px-6 relative z-10">
      <div className="flex justify-between items-end mb-20">
          <h2 className="text-5xl md:text-7xl font-display font-bold text-white">Sonic <span className="text-neon">Library</span></h2>
          <p className="hidden md:block text-gray-400 max-w-md text-right">Curated playlists and exclusive mixes designed to elevate the atmosphere.</p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-1">
        {[
            { title: "MIDNIGHT DRIVE", genre: "Melodic Techno", img: "https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?q=80&w=2670&auto=format&fit=crop" },
            { title: "SUMMER SESSIONS", genre: "House / Nu-Disco", img: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?q=80&w=2670&auto=format&fit=crop" },
            { title: "WAREHOUSE 99", genre: "Hard Groove", img: "https://images.unsplash.com/photo-1552065085-28c6e9346e23?q=80&w=2670&auto=format&fit=crop" }
        ].map((mix, i) => (
          <div key={i} className="group relative aspect-square overflow-hidden bg-black cursor-pointer">
            <img src={mix.img} className="object-cover w-full h-full opacity-60 group-hover:opacity-40 group-hover:scale-105 transition-all duration-500" />
            <div className="absolute inset-0 flex flex-col justify-end p-8">
                <div className="transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
                    <span className="text-neon text-xs font-mono mb-2 block">{mix.genre}</span>
                    <h3 className="text-3xl font-bold text-white mb-4 font-display uppercase">{mix.title}</h3>
                    <button className="flex items-center gap-2 text-white text-sm font-bold uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        Listen Now <ArrowRight size={16} className="text-neon" />
                    </button>
                </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  </section>
);

const EventsSection = () => (
  <section className="py-32 bg-black">
    <div className="container mx-auto px-6">
      <h2 className="text-5xl md:text-8xl font-display font-bold text-white mb-20 text-center tracking-tighter">
        TOUR <span className="text-gray-800">DATES</span>
      </h2>
      
      <div className="border-t border-white/10 min-h-[200px] flex flex-col justify-center items-center">
        {UPCOMING_EVENTS.length > 0 ? (
          UPCOMING_EVENTS.map((evt, i) => (
            <div key={evt.id} className="w-full group border-b border-white/10 py-10 flex flex-col md:flex-row items-center justify-between hover:bg-white/5 transition-colors px-4">
              <div className="flex items-center gap-8 md:w-1/2">
                  <span className="text-4xl md:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-b from-white to-gray-600 font-display w-32 text-right">
                      {evt.date.split(' ')[0]}
                  </span>
                  <div className="border-l border-white/20 pl-8 h-16 flex flex-col justify-center">
                      <span className="text-neon font-mono text-sm tracking-widest">{evt.date.split(' ')[1]}</span>
                      <span className="text-gray-400 text-sm uppercase tracking-widest">{evt.city}</span>
                  </div>
              </div>
              
              <div className="mt-6 md:mt-0 md:w-1/3 text-center md:text-left">
                  <h3 className="text-2xl font-bold text-white uppercase tracking-wide">{evt.venue}</h3>
                  <p className="text-gray-500 text-sm mt-1">{evt.type}</p>
              </div>

              <div className="mt-6 md:mt-0">
                  <button className="border border-white/20 text-white px-6 py-3 rounded-none hover:bg-neon hover:text-black hover:border-neon transition-all text-sm font-bold uppercase tracking-widest">
                      Tickets
                  </button>
              </div>
            </div>
          ))
        ) : (
            <div className="text-center py-12">
                <p className="text-2xl font-display text-gray-500 animate-pulse">SUMMER SEASON LOADING...</p>
                <p className="text-xs text-gray-600 mt-2 font-mono uppercase tracking-widest">Sign up for news</p>
            </div>
        )}
      </div>
    </div>
  </section>
);

const BookingSection = ({ setPage, addBooking }: { setPage: (p: string) => void, addBooking: (b: Booking) => void }) => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        date: '',
        type: 'Club Night',
        notes: '',
        budget: ''
    });
    const [submitted, setSubmitted] = useState(false);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        setFormData({...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        
        const newBooking: Booking = {
            id: Date.now().toString(),
            clientName: formData.name,
            email: formData.email,
            date: formData.date,
            eventType: formData.type,
            budget: formData.budget || 'Non specificato',
            status: 'Nuova',
            notes: formData.notes,
            location: 'Da definire'
        };

        addBooking(newBooking);
        setSubmitted(true);
        setFormData({ name: '', email: '', date: '', type: 'Club Night', notes: '', budget: '' });
    };

    return (
  <section className="py-24 bg-zinc-900">
    <div className="container mx-auto px-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-24">
        
        {/* Form */}
        <div>
          <h2 className="text-4xl font-display font-bold text-white mb-4">BOOK <span className="text-neon">RIZZO</span></h2>
          <p className="text-gray-400 mb-12 font-mono text-sm">FILL THE FORM FOR AVAILABILITY & RATES.</p>
          
          {submitted ? (
              <div className="bg-green-900/20 border border-green-500/50 p-8 text-center">
                  <div className="inline-block p-4 bg-green-500 rounded-full text-black mb-4"><Check size={32}/></div>
                  <h3 className="text-2xl text-white font-bold mb-2">REQUEST SENT</h3>
                  <p className="text-gray-400">I'll get back to you within 24 hours.</p>
                  <button onClick={() => setSubmitted(false)} className="mt-6 text-neon underline text-sm uppercase tracking-widest">Send another</button>
              </div>
          ) : (
            <form className="space-y-8" onSubmit={handleSubmit}>
                <div className="space-y-6">
                    <div className="grid grid-cols-2 gap-6">
                        <div className="group">
                            <label className="block text-gray-500 text-xs font-bold mb-2 uppercase tracking-widest group-focus-within:text-neon transition-colors">Name</label>
                            <input 
                                name="name" value={formData.name} onChange={handleChange}
                                type="text" className="w-full bg-black border-b border-gray-700 p-4 text-white focus:border-neon focus:outline-none transition-colors placeholder-gray-800" placeholder="JOHN DOE" required 
                            />
                        </div>
                        <div className="group">
                            <label className="block text-gray-500 text-xs font-bold mb-2 uppercase tracking-widest group-focus-within:text-neon transition-colors">Email</label>
                            <input 
                                name="email" value={formData.email} onChange={handleChange}
                                type="email" className="w-full bg-black border-b border-gray-700 p-4 text-white focus:border-neon focus:outline-none transition-colors placeholder-gray-800" placeholder="HELLO@EXAMPLE.COM" required 
                            />
                        </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-6">
                         <div className="group">
                            <label className="block text-gray-500 text-xs font-bold mb-2 uppercase tracking-widest group-focus-within:text-neon transition-colors">Date</label>
                            <input 
                                name="date" value={formData.date} onChange={handleChange}
                                type="date" className="w-full bg-black border-b border-gray-700 p-4 text-white focus:border-neon focus:outline-none transition-colors" required 
                            />
                        </div>
                        <div className="group">
                            <label className="block text-gray-500 text-xs font-bold mb-2 uppercase tracking-widest group-focus-within:text-neon transition-colors">Event Type</label>
                            <select 
                                name="type" value={formData.type} onChange={handleChange}
                                className="w-full bg-black border-b border-gray-700 p-4 text-white focus:border-neon focus:outline-none transition-colors appearance-none"
                            >
                                <option>Club Night</option>
                                <option>Private Party</option>
                                <option>Corporate</option>
                                <option>Festival</option>
                            </select>
                        </div>
                    </div>

                     <div className="group">
                        <label className="block text-gray-500 text-xs font-bold mb-2 uppercase tracking-widest group-focus-within:text-neon transition-colors">Budget Range (Optional)</label>
                        <input 
                            name="budget" value={formData.budget} onChange={handleChange}
                            type="text" className="w-full bg-black border-b border-gray-700 p-4 text-white focus:border-neon focus:outline-none transition-colors placeholder-gray-800" placeholder="€"
                        />
                    </div>

                    <div className="group">
                        <label className="block text-gray-500 text-xs font-bold mb-2 uppercase tracking-widest group-focus-within:text-neon transition-colors">Message</label>
                        <textarea 
                            name="notes" value={formData.notes} onChange={handleChange}
                            rows={4} className="w-full bg-black border-b border-gray-700 p-4 text-white focus:border-neon focus:outline-none transition-colors placeholder-gray-800" placeholder="TELL ME ABOUT THE VIBE..."
                        ></textarea>
                    </div>
                </div>

                <button type="submit" className="w-full bg-white hover:bg-neon hover:text-black text-black font-bold py-6 text-xl transition-colors uppercase tracking-widest">
                    SEND REQUEST
                </button>
            </form>
          )}
        </div>

        {/* Contact Info */}
        <div className="space-y-12 lg:pt-20">
             <div>
                <h3 className="text-white font-bold text-xl mb-6 uppercase tracking-wide">Direct Contact</h3>
                <a href="mailto:booking@rizzomusic.com" className="block text-3xl md:text-4xl font-bold text-gray-400 hover:text-neon transition-colors mb-2">booking@rizzomusic.com</a>
                <p className="text-gray-500 text-xl">+39 333 123 4567</p>
             </div>
             
             <div>
                <h3 className="text-white font-bold text-xl mb-6 uppercase tracking-wide">Follow</h3>
                <div className="flex gap-6">
                    {[Instagram, Facebook, Twitter].map((Icon, i) => (
                        <div key={i} className="w-16 h-16 border border-gray-800 flex items-center justify-center hover:border-neon hover:text-neon text-white transition-all cursor-pointer">
                            <Icon size={24} />
                        </div>
                    ))}
                </div>
             </div>

             <div className="p-8 border border-dashed border-gray-800 bg-black/50">
                <h4 className="text-neon font-bold mb-2 uppercase">Management</h4>
                <p className="text-gray-500 text-sm">
                    For press inquiries and international bookings, please contact my agency directly.
                </p>
             </div>
        </div>

      </div>
    </div>
  </section>
)};

// --- Admin Dashboard Components ---

interface EmailPreview {
    to: string;
    subject: string;
    body: string;
}

const AdminDashboard = ({ setPage, bookings, updateBooking }: { setPage: (p: string) => void, bookings: Booking[], updateBooking: (id: string, status: BookingStatus, emailData?: EmailPreview) => void }) => {
  const [activeTab, setActiveTab] = useState('bookings');
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [emailModal, setEmailModal] = useState<EmailPreview | null>(null);
  const [selectedClientEmail, setSelectedClientEmail] = useState<string | null>(null);

  // Refresh selected booking if the list changes
  useEffect(() => {
      if (selectedBooking) {
          const updated = bookings.find(b => b.id === selectedBooking.id);
          if (updated) setSelectedBooking(updated);
      }
  }, [bookings]);

  // Derive Clients from Bookings
  const clients = React.useMemo(() => {
      const map = new Map<string, {name: string, email: string, bookings: Booking[]}>();
      bookings.forEach(b => {
          if (!map.has(b.email)) {
              map.set(b.email, { name: b.clientName, email: b.email, bookings: [] });
          }
          map.get(b.email)!.bookings.push(b);
      });
      return Array.from(map.values());
  }, [bookings]);

  const selectedClient = selectedClientEmail ? clients.find(c => c.email === selectedClientEmail) : null;

  const handleStatusAction = (status: BookingStatus) => {
      if (!selectedBooking) return;
      
      let emailData: EmailPreview | undefined;

      if (status === 'Accettata') {
          emailData = {
              to: selectedBooking.email,
              subject: `RIZZO MUSIC: Booking Confirmed - ${selectedBooking.date}`,
              body: `Ciao ${selectedBooking.clientName},\n\nSono felice di confermarti la mia disponibilità per l'evento del ${selectedBooking.date}.\n\nTipologia: ${selectedBooking.eventType}\nBudget Concordato: ${selectedBooking.budget}\n\nProcederemo a breve con il contratto. In allegato troverai il mio rider tecnico.\n\nLet's rock,\nRizzo.`
          };
      } else if (status === 'Rifiutata') {
           emailData = {
              to: selectedBooking.email,
              subject: `RIZZO MUSIC: Update regarding your booking`,
              body: `Ciao ${selectedBooking.clientName},\n\nGrazie per avermi contattato. Purtroppo per la data del ${selectedBooking.date} non sono disponibile.\n\nSpero ci sia occasione in futuro.\n\nSaluti,\nRizzo.`
          };
      }

      if (emailData) {
          // Show modal preview before sending
          setEmailModal(emailData);
          // We pass the intent to update only after "Send" is clicked in modal
      } else {
          // For "Pagata" or other statuses without email
          updateBooking(selectedBooking.id, status);
      }
  };

  const confirmSendEmail = () => {
      if (selectedBooking && emailModal) {
          // Determine status based on subject (hacky but functional for UI prototype)
          const newStatus = emailModal.subject.includes('Confirmed') ? 'Accettata' : 'Rifiutata';
          updateBooking(selectedBooking.id, newStatus, emailModal);
          setEmailModal(null);
      }
  }

  return (
    <div className="min-h-screen flex bg-black text-gray-300 font-sans relative">
      {/* Email Simulation Modal */}
      {emailModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
              <div className="bg-zinc-900 border border-white/20 w-full max-w-lg shadow-2xl p-6">
                  <div className="flex justify-between items-center mb-4 border-b border-white/10 pb-4">
                      <h3 className="text-white font-bold flex items-center gap-2"><Mail className="text-neon"/> PREVIEW EMAIL</h3>
                      <button onClick={() => setEmailModal(null)} className="text-gray-500 hover:text-white"><X/></button>
                  </div>
                  <div className="space-y-4 font-mono text-sm">
                      <div>
                          <span className="text-gray-500 block uppercase text-xs tracking-widest">To</span>
                          <span className="text-white">{emailModal.to}</span>
                      </div>
                       <div>
                          <span className="text-gray-500 block uppercase text-xs tracking-widest">Subject</span>
                          <span className="text-white">{emailModal.subject}</span>
                      </div>
                       <div className="bg-black p-4 border border-white/10 text-gray-300 whitespace-pre-wrap">
                          {emailModal.body}
                      </div>
                  </div>
                  <div className="mt-6 flex justify-end gap-4">
                      <button onClick={() => setEmailModal(null)} className="px-4 py-2 text-sm text-gray-400 hover:text-white uppercase tracking-wider">Cancel</button>
                      <button onClick={confirmSendEmail} className="bg-neon text-black px-6 py-2 font-bold uppercase tracking-wider hover:bg-white transition-colors flex items-center gap-2">
                          <Send size={16}/> Send & Update
                      </button>
                  </div>
              </div>
          </div>
      )}

      {/* Admin Sidebar */}
      <div className="w-64 border-r border-white/10 hidden md:flex flex-col bg-zinc-950">
        <div className="p-8 border-b border-white/10">
            <h2 className="text-xl font-bold text-white font-display tracking-wider">RIZZO<span className="text-neon">ADMIN</span></h2>
        </div>
        <nav className="flex-1 p-4 space-y-2">
            <button onClick={() => setActiveTab('dashboard')} className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-bold uppercase tracking-wider transition-colors ${activeTab === 'dashboard' ? 'text-neon bg-white/5 border-l-2 border-neon' : 'text-gray-500 hover:text-white'}`}>
                <LayoutDashboard size={18} /> Dashboard
            </button>
            <button onClick={() => setActiveTab('bookings')} className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-bold uppercase tracking-wider transition-colors ${activeTab === 'bookings' ? 'text-neon bg-white/5 border-l-2 border-neon' : 'text-gray-500 hover:text-white'}`}>
                <ListMusic size={18} /> Bookings
            </button>
            <button onClick={() => setActiveTab('crm')} className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-bold uppercase tracking-wider transition-colors ${activeTab === 'crm' ? 'text-neon bg-white/5 border-l-2 border-neon' : 'text-gray-500 hover:text-white'}`}>
                <Users size={18} /> Clients
            </button>
        </nav>
        <div className="p-4 border-t border-white/10">
            <button onClick={() => setPage('home')} className="flex items-center gap-2 text-gray-500 hover:text-white text-sm w-full p-2">
                <X size={16} /> LOGOUT
            </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-8 overflow-y-auto">
         {activeTab === 'bookings' && (
            <>
            <h2 className="text-3xl font-bold text-white mb-8 font-display uppercase">Booking Requests</h2>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                
                {/* List */}
                <div className="bg-zinc-900 border border-white/10 h-[600px] overflow-y-auto">
                    {bookings.length === 0 ? (
                        <div className="p-8 text-center text-gray-600 flex flex-col items-center h-full justify-center">
                            <AlertCircle size={32} className="mb-2 opacity-50"/>
                            <p className="text-xs uppercase tracking-widest">No active bookings</p>
                        </div>
                    ) : (
                    <div className="divide-y divide-white/10">
                        {bookings.slice().reverse().map(b => (
                            <div 
                                key={b.id} 
                                onClick={() => setSelectedBooking(b)}
                                className={`p-6 cursor-pointer hover:bg-white/5 transition-colors ${selectedBooking?.id === b.id ? 'bg-white/5 border-l-2 border-neon' : 'border-l-2 border-transparent'}`}
                            >
                                <div className="flex justify-between items-start mb-2">
                                    <h4 className="font-bold text-white">{b.clientName}</h4>
                                    <span className={`text-[10px] font-bold px-2 py-1 uppercase tracking-wider ${
                                        b.status === 'Nuova' ? 'bg-neon text-black' :
                                        b.status === 'Accettata' ? 'bg-green-600 text-white' :
                                        b.status === 'Rifiutata' ? 'bg-red-600 text-white' :
                                        'bg-gray-700 text-white'
                                    }`}>{b.status}</span>
                                </div>
                                <p className="text-xs text-gray-500 font-mono">{b.date} • {b.eventType}</p>
                            </div>
                        ))}
                    </div>
                    )}
                </div>

                {/* Details */}
                <div className="lg:col-span-2">
                    {selectedBooking ? (
                        <div className="bg-zinc-900 border border-white/10 p-8 h-full">
                            <div className="flex justify-between items-center mb-8 pb-8 border-b border-white/10">
                                <div>
                                    <h3 className="text-2xl font-bold text-white mb-1">{selectedBooking.eventType}</h3>
                                    <p className="text-neon font-mono text-sm">ID: #{selectedBooking.id}</p>
                                </div>
                                <div className="flex gap-3">
                                    {selectedBooking.status === 'Nuova' && (
                                        <>
                                            <button onClick={() => handleStatusAction('Accettata')} className="bg-white hover:bg-neon hover:text-black text-black px-6 py-2 text-sm font-bold uppercase tracking-wider transition-colors">Accept</button>
                                            <button onClick={() => handleStatusAction('Rifiutata')} className="border border-red-500 text-red-500 hover:bg-red-500 hover:text-white px-6 py-2 text-sm font-bold uppercase tracking-wider transition-colors">Decline</button>
                                        </>
                                    )}
                                    {selectedBooking.status === 'Accettata' && (
                                         <button onClick={() => handleStatusAction('Pagata')} className="bg-green-600 text-white px-6 py-2 text-sm font-bold uppercase tracking-wider">Mark Paid</button>
                                    )}
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-8 mb-8">
                                <div>
                                    <span className="block text-xs text-gray-500 uppercase tracking-widest mb-1">Client</span>
                                    <span className="text-lg text-white font-bold">{selectedBooking.clientName}</span>
                                    <span className="block text-sm text-gray-400 mt-1">{selectedBooking.email}</span>
                                </div>
                                <div>
                                    <span className="block text-xs text-gray-500 uppercase tracking-widest mb-1">Date</span>
                                    <span className="text-lg text-white font-bold">{selectedBooking.date}</span>
                                </div>
                                <div>
                                    <span className="block text-xs text-gray-500 uppercase tracking-widest mb-1">Budget</span>
                                    <span className="text-lg text-white font-bold">{selectedBooking.budget}</span>
                                </div>
                                <div>
                                    <span className="block text-xs text-gray-500 uppercase tracking-widest mb-1">Status</span>
                                    <span className="text-lg text-white font-bold">{selectedBooking.status}</span>
                                </div>
                            </div>

                            <div className="bg-black p-6 border border-white/10 mb-8">
                                <h4 className="text-xs text-gray-500 uppercase tracking-widest mb-4">Notes</h4>
                                <p className="text-gray-300 leading-relaxed">{selectedBooking.notes || "Nessuna nota aggiuntiva."}</p>
                            </div>
                        </div>
                    ) : (
                        <div className="h-full flex flex-col items-center justify-center text-gray-600 bg-zinc-900/50 border border-white/5 border-dashed">
                            <ListMusic size={48} className="mb-4 opacity-20" />
                            <p className="uppercase tracking-widest text-sm">Select a booking to view details</p>
                        </div>
                    )}
                </div>
            </div>
            </>
         )}

         {activeTab === 'dashboard' && (
            <>
             <h2 className="text-3xl font-bold text-white mb-8 font-display uppercase">Overview</h2>
             <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-zinc-900 border border-white/10 p-8 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity"><Mail size={64}/></div>
                    <h3 className="text-gray-500 text-xs font-bold uppercase tracking-widest mb-2">Pending Requests</h3>
                    <p className="text-5xl font-bold text-white">{bookings.filter(b => b.status === 'Nuova').length}</p>
                    <div className="w-full bg-gray-800 h-1 mt-4"><div className={`bg-neon h-1`} style={{width: `${bookings.length > 0 ? (bookings.filter(b => b.status === 'Nuova').length / bookings.length) * 100 : 0}%`}}></div></div>
                </div>
                <div className="bg-zinc-900 border border-white/10 p-8 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity"><Calendar size={64}/></div>
                    <h3 className="text-gray-500 text-xs font-bold uppercase tracking-widest mb-2">Upcoming Gigs</h3>
                    <p className="text-5xl font-bold text-white">0</p>
                     <div className="w-full bg-gray-800 h-1 mt-4"><div className="bg-white h-1 w-0"></div></div>
                </div>
                <div className="bg-zinc-900 border border-white/10 p-8 relative overflow-hidden group">
                     <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity"><Download size={64}/></div>
                    <h3 className="text-gray-500 text-xs font-bold uppercase tracking-widest mb-2">Press Kit Downloads</h3>
                    <p className="text-5xl font-bold text-white">124</p>
                     <div className="w-full bg-gray-800 h-1 mt-4"><div className="bg-purple-500 h-1 w-1/2"></div></div>
                </div>
             </div>
            </>
         )}
         
         {(activeTab === 'crm') && (
            <>
            <h2 className="text-3xl font-bold text-white mb-8 font-display uppercase">Client Management</h2>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Client List */}
                <div className="bg-zinc-900 border border-white/10 h-[600px] overflow-y-auto">
                    {clients.length === 0 ? (
                        <div className="p-8 text-center text-gray-600 flex flex-col items-center h-full justify-center">
                            <Users size={32} className="mb-2 opacity-50"/>
                            <p className="text-xs uppercase tracking-widest">No clients found</p>
                        </div>
                    ) : (
                         <div className="divide-y divide-white/10">
                            {clients.map(client => (
                                <div 
                                    key={client.email} 
                                    onClick={() => setSelectedClientEmail(client.email)}
                                    className={`p-6 cursor-pointer hover:bg-white/5 transition-colors ${selectedClientEmail === client.email ? 'bg-white/5 border-l-2 border-neon' : 'border-l-2 border-transparent'}`}
                                >
                                    <h4 className="font-bold text-white">{client.name}</h4>
                                    <p className="text-xs text-gray-500 font-mono mb-2">{client.email}</p>
                                    <div className="flex items-center gap-2">
                                        <span className="text-[10px] bg-gray-800 text-gray-300 px-2 py-1 uppercase tracking-wider rounded-sm">
                                            {client.bookings.length} Bookings
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Client Details */}
                <div className="lg:col-span-2">
                    {selectedClient ? (
                        <div className="bg-zinc-900 border border-white/10 p-8 h-full">
                            <div className="flex items-center gap-4 mb-8 pb-8 border-b border-white/10">
                                <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center text-neon font-display text-2xl font-bold">
                                    {selectedClient.name.charAt(0)}
                                </div>
                                <div>
                                    <h3 className="text-2xl font-bold text-white">{selectedClient.name}</h3>
                                    <p className="text-gray-500 font-mono">{selectedClient.email}</p>
                                </div>
                            </div>

                            <div className="mb-8">
                                <h4 className="text-xs text-neon uppercase tracking-widest mb-4 font-bold">Booking History</h4>
                                <div className="bg-black border border-white/10 overflow-hidden">
                                    <table className="w-full text-left text-sm">
                                        <thead className="bg-white/5 text-gray-500 font-bold uppercase tracking-wider text-xs">
                                            <tr>
                                                <th className="p-4">Date</th>
                                                <th className="p-4">Event</th>
                                                <th className="p-4">Budget</th>
                                                <th className="p-4">Status</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-white/10">
                                            {selectedClient.bookings.map(b => (
                                                <tr key={b.id} className="hover:bg-white/5 transition-colors">
                                                    <td className="p-4 font-mono text-gray-300">{b.date}</td>
                                                    <td className="p-4 text-white font-bold">{b.eventType}</td>
                                                    <td className="p-4 text-gray-400">{b.budget}</td>
                                                    <td className="p-4">
                                                        <span className={`text-[10px] font-bold px-2 py-1 uppercase tracking-wider ${
                                                            b.status === 'Nuova' ? 'bg-neon text-black' :
                                                            b.status === 'Accettata' ? 'bg-green-600 text-white' :
                                                            b.status === 'Rifiutata' ? 'bg-red-600 text-white' :
                                                            'bg-gray-700 text-white'
                                                        }`}>{b.status}</span>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>

                            <div className="bg-black p-6 border border-white/10">
                                <h4 className="text-xs text-gray-500 uppercase tracking-widest mb-4">Combined Notes</h4>
                                <div className="space-y-4">
                                    {selectedClient.bookings.map(b => (
                                        b.notes && (
                                            <div key={b.id} className="text-sm text-gray-400 border-l-2 border-white/20 pl-4">
                                                <p className="text-xs text-gray-600 mb-1">{b.date} - {b.eventType}</p>
                                                <p>{b.notes}</p>
                                            </div>
                                        )
                                    ))}
                                    {selectedClient.bookings.every(b => !b.notes) && <p className="text-gray-600 italic">No notes available.</p>}
                                </div>
                            </div>
                        </div>
                    ) : (
                         <div className="h-full flex flex-col items-center justify-center text-gray-600 bg-zinc-900/50 border border-white/5 border-dashed">
                            <Users size={48} className="mb-4 opacity-20" />
                            <p className="uppercase tracking-widest text-sm">Select a client to view details</p>
                        </div>
                    )}
                </div>
            </div>
         </>
         )}
      </div>
    </div>
  );
};

const LoginScreen = ({ onSuccess }: { onSuccess: () => void }) => {
    const [pass, setPass] = useState('');
    const [error, setError] = useState(false);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (pass === 'admin') {
            onSuccess();
        } else {
            setError(true);
        }
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-black relative overflow-hidden">
             <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1598387993441-a364f854c3e1?q=80&w=2676&auto=format&fit=crop')] bg-cover bg-center opacity-20 blur-sm"></div>
            <div className="bg-zinc-900 p-12 border border-white/10 w-full max-w-md relative z-10 shadow-2xl">
                <div className="text-center mb-8">
                    <h2 className="text-3xl font-bold text-white font-display mb-2">ACCESS</h2>
                    <p className="text-neon text-xs uppercase tracking-[0.3em]">Authorized Personnel Only</p>
                </div>
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <input 
                            type="password" 
                            className="w-full bg-black border border-white/20 text-white p-4 text-center tracking-widest focus:border-neon focus:outline-none transition-colors" 
                            placeholder="ENTER PASSWORD"
                            value={pass}
                            onChange={(e) => setPass(e.target.value)}
                        />
                    </div>
                    {error && <p className="text-red-500 text-xs text-center uppercase tracking-widest animate-pulse">Access Denied</p>}
                    <button type="submit" className="w-full bg-white hover:bg-neon hover:text-black text-black font-bold py-4 uppercase tracking-widest transition-colors">Enter System</button>
                </form>
            </div>
        </div>
    )
}

// --- Main App Component ---

const App = () => {
  const [currentPage, setCurrentPage] = useState('home');
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const [bookings, setBookings] = useState<Booking[]>(INITIAL_BOOKINGS);
  const [notification, setNotification] = useState<{message: string, type: 'success'|'info'} | null>(null);

  const addBooking = (newBooking: Booking) => {
      setBookings(prev => [...prev, newBooking]);
  };

  const updateBooking = (id: string, status: BookingStatus, emailData?: EmailPreview) => {
      setBookings(prev => prev.map(b => b.id === id ? { ...b, status } : b));
      
      if (emailData) {
          // Show system notification simulating email send
          setNotification({
              message: `Email sent to ${emailData.to}`,
              type: 'success'
          });
          setTimeout(() => setNotification(null), 3000);
      }
  };

  // Handle Routing
  const renderPage = () => {
    switch (currentPage) {
      case 'home':
        return (
          <>
            <Hero setPage={setCurrentPage} />
            <EventsSection />
            <MusicSection />
          </>
        );
      case 'about':
        return <About />;
      case 'music':
        return <MusicSection />;
      case 'events':
        return <EventsSection />;
      case 'booking':
        return <BookingSection setPage={setCurrentPage} addBooking={addBooking} />;
      case 'admin':
        return isAdminLoggedIn 
            ? <AdminDashboard setPage={setCurrentPage} bookings={bookings} updateBooking={updateBooking} /> 
            : <LoginScreen onSuccess={() => setIsAdminLoggedIn(true)} />;
      case 'login': 
        return isAdminLoggedIn 
            ? <AdminDashboard setPage={setCurrentPage} bookings={bookings} updateBooking={updateBooking} /> 
            : <LoginScreen onSuccess={() => setIsAdminLoggedIn(true)} />;
      default:
        return <Hero setPage={setCurrentPage} />;
    }
  };

  // Admin view wrapper
  if (currentPage === 'admin' || (currentPage === 'login')) {
       if (currentPage === 'login' && !isAdminLoggedIn) return <LoginScreen onSuccess={() => { setIsAdminLoggedIn(true); setCurrentPage('admin'); }} />;
       return (
           <>
            <AdminDashboard setPage={setCurrentPage} bookings={bookings} updateBooking={updateBooking} />
            {notification && (
                <div className="fixed top-6 left-1/2 transform -translate-x-1/2 z-[60] bg-neon text-black px-6 py-3 font-bold uppercase tracking-wider shadow-[0_0_20px_rgba(204,255,0,0.5)] flex items-center gap-2 animate-bounce">
                    <Check size={20}/> {notification.message}
                </div>
            )}
           </>
       );
  }

  return (
    <div className="min-h-screen bg-black text-white font-sans selection:bg-neon selection:text-black">
      <Navbar setPage={setCurrentPage} currentPage={currentPage} />
      
      <main>
        {renderPage()}
      </main>

      {/* Footer */}
      <footer className="bg-zinc-950 border-t border-white/10 py-20">
        <div className="container mx-auto px-6 flex flex-col md:flex-row justify-between items-end gap-12">
          <div>
             <h2 className="text-4xl font-bold font-display text-white mb-4">RIZZO<span className="text-neon">.</span></h2>
             <p className="text-gray-600 text-xs uppercase tracking-widest max-w-xs">
                Defining the sound of the underground since 2014. All rights reserved.
             </p>
          </div>
          <div className="flex gap-8">
             <a href="#" className="text-gray-500 hover:text-white text-sm uppercase tracking-widest">Instagram</a>
             <a href="#" className="text-gray-500 hover:text-white text-sm uppercase tracking-widest">Soundcloud</a>
             <a href="#" className="text-gray-500 hover:text-white text-sm uppercase tracking-widest">Spotify</a>
          </div>
        </div>
      </footer>

      <AIAssistant />
    </div>
  );
};

const root = createRoot(document.getElementById('root')!);
root.render(<App />);