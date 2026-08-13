let audioCtx: AudioContext | null = null;

export function playAudiometerTone(frequency: number, intensityDbDec: number = 30, durationMs: number = 1500) {
    try {
        if (!audioCtx) {
            audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
        }

        // Resume if suspended (browser auto-play policies)
        if (audioCtx.state === 'suspended') {
            audioCtx.resume();
        }

        const oscillator = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();

        // Calculate a mock volume based on the UI intensity (roughly between 0 and 1)
        // 0 dB = 0, 90 dB = 1
        const maxDb = 90;
        const normalizedVol = Math.max(0, Math.min(1, intensityDbDec / maxDb));
        // Simple exponential curve to make volume changes more perceptible
        const volume = Math.pow(normalizedVol, 2);

        oscillator.type = 'sine';
        oscillator.frequency.value = frequency;

        // Smooth attack and release to prevent clicking
        const now = audioCtx.currentTime;
        const durationSec = durationMs / 1000;

        gainNode.gain.setValueAtTime(0, now);
        gainNode.gain.linearRampToValueAtTime(volume, now + 0.1);
        gainNode.gain.setValueAtTime(volume, now + durationSec - 0.1);
        gainNode.gain.linearRampToValueAtTime(0, now + durationSec);

        oscillator.connect(gainNode);
        gainNode.connect(audioCtx.destination);

        oscillator.start(now);
        oscillator.stop(now + durationSec + 0.1);

    } catch (e) {
        console.error("Audio playback failed", e);
    }
}
