/**
 * Synthesizes a clean, premium two-tone notification chime using the browser's native Web Audio API.
 * This runs completely client-side and requires zero external file assets.
 */
export function playNotificationSound() {
  if (typeof window === "undefined") return;
  
  try {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;

    const ctx = new AudioContextClass();
    
    // Tone 1: Warm intermediate note
    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    
    osc1.connect(gain1);
    gain1.connect(ctx.destination);
    
    osc1.type = "sine";
    osc1.frequency.setValueAtTime(587.33, ctx.currentTime); // D5 frequency
    gain1.gain.setValueAtTime(0.06, ctx.currentTime);
    gain1.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
    
    osc1.start();
    osc1.stop(ctx.currentTime + 0.25);

    // Tone 2: Crisp harmonic high note
    setTimeout(() => {
      try {
        if (ctx.state === "closed") return;
        const osc2 = ctx.createOscillator();
        const gain2 = ctx.createGain();
        
        osc2.connect(gain2);
        gain2.connect(ctx.destination);
        
        osc2.type = "sine";
        osc2.frequency.setValueAtTime(880.00, ctx.currentTime); // A5 frequency
        gain2.gain.setValueAtTime(0.08, ctx.currentTime);
        gain2.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
        
        osc2.start();
        osc2.stop(ctx.currentTime + 0.35);
      } catch (err) {
        // Silent catch for audio context suspension/close states
      }
    }, 70);
  } catch (err) {
    console.warn("Web Audio chime synthesis not supported or blocked by browser policies", err);
  }
}
