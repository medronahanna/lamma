import { useEffect, useRef, useState } from 'react';
import { Mic, MicOff } from 'lucide-react';

const SR = typeof window !== 'undefined' ? window.SpeechRecognition || window.webkitSpeechRecognition : null;

/** Voice input (Web Speech API). English or Egyptian Arabic. Calls onText(transcript) when speech was recognised. */
export default function VoiceButton({ onText, label = 'Speak instead of typing' }) {
  const [lang, setLang] = useState('en-US'); const [on, setOn] = useState(false); const [msg, setMsg] = useState('');
  const rec = useRef(null);
  useEffect(() => () => { try { rec.current?.abort(); } catch { /* already stopped */ } }, []);

  if (!SR) return <button type="button" className="btn btn-ghost btn-sm" disabled title="Voice input is not supported in this browser. Try Chrome or Edge." aria-label="Voice input not supported"><MicOff size={14} /></button>;

  const toggle = () => {
    if (on) { rec.current?.stop(); return; }
    const r = new SR(); r.lang = lang; r.interimResults = false; r.maxAlternatives = 1;
    r.onresult = (e) => { const t = Array.from(e.results).map((x) => x[0].transcript).join(' ').trim(); if (t) onText(t); };
    r.onerror = (e) => { setMsg(e.error === 'not-allowed' ? 'Microphone permission was denied.' : e.error === 'no-speech' ? 'I did not hear anything.' : 'Voice input failed. Try again.'); setOn(false); };
    r.onend = () => setOn(false);
    rec.current = r; setMsg('');
    try { r.start(); setOn(true); } catch { setOn(false); }
  };
  return (
    <span className="voice">
      <button type="button" className={`btn btn-sm ${on ? 'btn-accent' : 'btn-ghost'}`} aria-pressed={on} aria-label={on ? 'Stop listening' : label} onClick={toggle}><Mic size={14} />{on ? 'Listening…' : ''}</button>
      <button type="button" className="btn btn-ghost btn-sm" onClick={() => setLang((l) => (l === 'en-US' ? 'ar-EG' : 'en-US'))} aria-label={`Voice language: ${lang === 'en-US' ? 'English' : 'Arabic'}. Click to switch.`} title="Switch voice language">{lang === 'en-US' ? 'EN' : 'عربي'}</button>
      {msg && <small role="status">{msg}</small>}
    </span>
  );
}
