// Microphone reading for English Coach: MPSpeech.start({ single, maxAlternatives, onReady, onPartial, onFinal, onEnd }) -> stop() | null.
// onReady(): mic audio stream is open (user can speak now); onPartial(text, alts); onFinal(text, alts); onEnd(reason).
(function () {
  globalThis.MPSpeech = {
    start(h) {
      const R = globalThis.SpeechRecognition || globalThis.webkitSpeechRecognition;
      if (!R) return null;
      let rec, over = false, heard = false, quiet = 0, gotFinal = false;
      const single = !!h.single;
      const end = reason => {
        if (over) return;
        over = true;
        try { rec.onend = rec.onerror = rec.onresult = rec.onaudiostart = null; rec.abort(); } catch (e) { /* already stopped */ }
        if (h.onEnd) h.onEnd(reason);
      };
      const open = () => {
        rec = new R();
        rec.lang = 'en-US';
        rec.interimResults = true;
        rec.continuous = !single;
        rec.maxAlternatives = h.maxAlternatives || 5;
        rec.onaudiostart = () => { if (!over && h.onReady) h.onReady(); };
        rec.onresult = e => {
          if (over) return;
          heard = true; quiet = 0;
          let interim = '';
          const interimAlts = [];
          for (let i = e.resultIndex; i < e.results.length; i++) {
            const r = e.results[i];
            const alts = [];
            for (let a = 0; a < r.length; a++) {
              const tx = (r[a] && r[a].transcript || '').trim();
              if (tx) alts.push(tx);
            }
            const best = alts[0] || '';
            if (r.isFinal) {
              gotFinal = true;
              if (h.onFinal) h.onFinal(best, alts);
              if (over) return;
            } else if (best) {
              interim += best + ' ';
              alts.forEach(tx => { if (!interimAlts.includes(tx)) interimAlts.push(tx); });
            }
          }
          const trimmed = interim.trim();
          if (trimmed && !over && h.onPartial) h.onPartial(trimmed, interimAlts);
        };
        rec.onerror = e => {
          if (e.error === 'not-allowed' || e.error === 'service-not-allowed') end('denied');
          else if (e.error === 'no-speech') { if (!heard && ++quiet > (single ? 1 : 3)) end('nospeech'); }
          else if (e.error !== 'aborted') end('error');
        };
        rec.onend = () => {
          if (over) return;
          if (single) {
            if (gotFinal) { end('stopped'); return; }
            if (!heard && ++quiet <= 1) { try { open(); } catch (e) { end('error'); } return; }
            end('nospeech');
            return;
          }
          // Continuous mode: Safari and Chrome end the session after silence; start another until stop().
          try { open(); } catch (e) { end('error'); }
        };
        rec.start();
      };
      try { open(); } catch (e) { return null; }
      return () => end('stopped');
    }
  };
})();
