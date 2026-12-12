// Microphone reading for My Path: MPSpeech.start({ onPartial, onFinal, onEnd }) -> stop() | null (no SpeechRecognition).
// onPartial(text): the phrase being heard now; onFinal(text): a settled phrase; onEnd(reason): 'denied' | 'nospeech' | 'error' | 'stopped', once.
(function () {
  globalThis.MPSpeech = {
    start(h) {
      const R = globalThis.SpeechRecognition || globalThis.webkitSpeechRecognition;
      if (!R) return null;
      let rec, over = false, heard = false, quiet = 0;
      const end = reason => {
        if (over) return;
        over = true;
        try { rec.onend = rec.onerror = rec.onresult = null; rec.abort(); } catch (e) { /* already stopped */ }
        h.onEnd(reason);
      };
      const open = () => {
        rec = new R();
        rec.lang = 'en-US'; rec.interimResults = true; rec.continuous = true;
        rec.onresult = e => {
          heard = true; quiet = 0;
          let interim = '';
          for (let i = e.resultIndex; i < e.results.length; i++) {
            const r = e.results[i], t = r[0].transcript;
            if (r.isFinal) h.onFinal(t); else interim += t + ' ';
          }
          h.onPartial(interim.trim());
        };
        rec.onerror = e => {
          if (e.error === 'not-allowed' || e.error === 'service-not-allowed') end('denied');
          else if (e.error === 'no-speech') { if (!heard && ++quiet > 3) end('nospeech'); }
          else if (e.error !== 'aborted') end('error');
        };
        // Safari and Chrome end the session after silence: start another until stop().
        rec.onend = () => { if (!over) { try { open(); } catch (e) { end('error'); } } };
        rec.start();
      };
      try { open(); } catch (e) { return null; }
      return () => end('stopped');
    }
  };
})();
