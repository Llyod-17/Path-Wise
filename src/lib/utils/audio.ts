import { SPEECH_AUDIO_MANIFEST } from '#lib/data/speech-manifest';

let audioCtx: AudioContext | null = null;
let cachedVoices: SpeechSynthesisVoice[] = [];
let activeAudioEl: HTMLAudioElement | null = null;
let activeUtterance: SpeechSynthesisUtterance | null = null;
let activeSafetyTimer: ReturnType<typeof setTimeout> | null = null;
let activeStartTimer: ReturnType<typeof setTimeout> | null = null;
let activeSpeakToken = 0;

function getAudioContext(): AudioContext | null {
	if (typeof window === 'undefined') return null;
	if (!audioCtx) {
		const Ctx =
			window.AudioContext ||
			(window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
		if (!Ctx) return null;
		audioCtx = new Ctx();
	}
	if (audioCtx.state === 'suspended') {
		void audioCtx.resume();
	}
	return audioCtx;
}

function clearTimers(): void {
	if (activeSafetyTimer !== null) {
		clearTimeout(activeSafetyTimer);
		activeSafetyTimer = null;
	}
	if (activeStartTimer !== null) {
		clearTimeout(activeStartTimer);
		activeStartTimer = null;
	}
}

export function normalizeSpeechKey(text: string): string {
	return text.replace(/[“”"]/g, '').replace(/\s+/g, ' ').trim().toLowerCase();
}

export function initVoices(): void {
	if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
	const load = () => {
		cachedVoices = window.speechSynthesis.getVoices();
	};
	load();
	window.speechSynthesis.addEventListener('voiceschanged', load);
}

function findBestVoice(bcp47: string): SpeechSynthesisVoice | null {
	if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
	const voices = cachedVoices.length > 0 ? cachedVoices : window.speechSynthesis.getVoices();
	if (voices.length === 0) return null;

	const target = bcp47.toLowerCase();
	const prefix = target.split('-')[0];

	return (
		voices.find((v) => v.lang.toLowerCase() === target && v.localService) ??
		voices.find((v) => v.lang.toLowerCase() === target) ??
		voices.find((v) => v.lang.toLowerCase().startsWith(prefix) && v.localService) ??
		voices.find((v) => v.lang.toLowerCase().startsWith(prefix)) ??
		voices.find((v) => v.default) ??
		voices[0] ??
		null
	);
}

function speakWithWebSpeech(
	token: number,
	options: {
		text: string;
		lang: string;
		rate?: number;
		onStart?: () => void;
		onEnd?: () => void;
		onUnsupported?: () => void;
	}
): boolean {
	if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
		options.onUnsupported?.();
		return false;
	}

	try {
		const synth = window.speechSynthesis;
		const clean = options.text
			.replace(/\([^)]*\)/g, '')
			.replace(/[“”"]/g, '')
			.trim();
		if (!clean) return false;

		const voices = cachedVoices.length > 0 ? cachedVoices : synth.getVoices();
		if (voices.length === 0) {
			options.onUnsupported?.();
			return false;
		}

		const needsCancelDelay = synth.speaking || synth.pending;
		if (needsCancelDelay) {
			synth.cancel();
		}

		const dispatch = () => {
			if (token !== activeSpeakToken) return;
			if (synth.paused) synth.resume();

			const utter = new SpeechSynthesisUtterance(clean);
			utter.lang = options.lang;
			utter.rate = options.rate ?? 1.0;
			utter.pitch = 1.0;
			utter.volume = 1.0;

			const voice = findBestVoice(options.lang);
			if (voice) utter.voice = voice;

			// Anchor utterance in module scope so Chromium V8 does not GC mid-speech
			activeUtterance = utter;

			let started = false;
			let ended = false;
			const finish = () => {
				if (ended || token !== activeSpeakToken) return;
				ended = true;
				clearTimers();
				if (activeUtterance === utter) activeUtterance = null;
				options.onEnd?.();
			};

			utter.onstart = () => {
				if (token !== activeSpeakToken) return;
				started = true;
				if (activeStartTimer !== null) {
					clearTimeout(activeStartTimer);
					activeStartTimer = null;
				}
				options.onStart?.();
			};

			utter.onend = finish;
			utter.onerror = () => {
				if (ended || token !== activeSpeakToken) return;
				ended = true;
				clearTimers();
				if (activeUtterance === utter) activeUtterance = null;
				if (!started) {
					options.onUnsupported?.();
				} else {
					options.onEnd?.();
				}
			};

			activeStartTimer = setTimeout(() => {
				if (token !== activeSpeakToken || started || ended) return;
				if (!synth.speaking) {
					ended = true;
					clearTimers();
					if (activeUtterance === utter) activeUtterance = null;
					options.onUnsupported?.();
				}
			}, 1200);

			const safetyMs = Math.max(5000, clean.length * 160);
			activeSafetyTimer = setTimeout(finish, safetyMs);

			synth.speak(utter);
		};

		if (needsCancelDelay) {
			setTimeout(dispatch, 50);
		} else {
			dispatch();
		}
		return true;
	} catch {
		options.onUnsupported?.();
		return false;
	}
}

export function updateActiveSpeechRate(rate: number): void {
	if (activeAudioEl) {
		activeAudioEl.playbackRate = rate;
	}
}

export function speakText(options: {
	text: string;
	lang: string;
	rate?: number;
	onStart?: () => void;
	onEnd?: () => void;
	onUnsupported?: () => void;
}): boolean {
	if (typeof window === 'undefined') {
		options.onUnsupported?.();
		return false;
	}

	stopSpeaking();
	const token = ++activeSpeakToken;

	const key = normalizeSpeechKey(options.text);
	const bundledAudioUrl = SPEECH_AUDIO_MANIFEST[key];

	// Primary path: play bundled native-accent MP3 clip (100% reliable on Linux, desktop & mobile)
	if (bundledAudioUrl && typeof Audio !== 'undefined') {
		try {
			const el = new Audio(bundledAudioUrl);
			el.preload = 'auto';
			el.playbackRate = options.rate ?? 1.0;
			if ('preservesPitch' in el) {
				el.preservesPitch = true;
			}
			activeAudioEl = el;

			let ended = false;
			const finish = () => {
				if (ended || token !== activeSpeakToken) return;
				ended = true;
				clearTimers();
				if (activeAudioEl === el) activeAudioEl = null;
				options.onEnd?.();
			};

			const fallbackToWebSpeech = () => {
				if (ended || token !== activeSpeakToken) return;
				if (activeAudioEl === el) {
					el.pause();
					activeAudioEl = null;
				}
				speakWithWebSpeech(token, options);
			};

			el.onplaying = () => {
				if (token !== activeSpeakToken) return;
				options.onStart?.();
			};
			el.onended = finish;
			el.onerror = fallbackToWebSpeech;

			void el.play().catch(fallbackToWebSpeech);
			return true;
		} catch {
			return speakWithWebSpeech(token, options);
		}
	}

	return speakWithWebSpeech(token, options);
}

export function stopSpeaking(): void {
	activeSpeakToken += 1;
	clearTimers();

	if (activeAudioEl) {
		try {
			activeAudioEl.onplaying = null;
			activeAudioEl.onended = null;
			activeAudioEl.onerror = null;
			activeAudioEl.pause();
			activeAudioEl.currentTime = 0;
		} catch {
			// Ignore
		}
		activeAudioEl = null;
	}

	activeUtterance = null;
	if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
	try {
		if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
			window.speechSynthesis.cancel();
		}
	} catch {
		// Ignore
	}
}

// --- Procedural Web Audio Tactile Expedition SFX ---

export function playTapSfx(): void {
	const ctx = getAudioContext();
	if (!ctx) return;
	const now = ctx.currentTime;
	const osc = ctx.createOscillator();
	const gain = ctx.createGain();
	osc.type = 'triangle';
	osc.frequency.setValueAtTime(520, now);
	osc.frequency.exponentialRampToValueAtTime(220, now + 0.032);
	gain.gain.setValueAtTime(0.06, now);
	gain.gain.exponentialRampToValueAtTime(0.001, now + 0.035);
	osc.connect(gain);
	gain.connect(ctx.destination);
	osc.start(now);
	osc.stop(now + 0.04);
}

export function playFlipSfx(): void {
	const ctx = getAudioContext();
	if (!ctx) return;
	const now = ctx.currentTime;
	const osc = ctx.createOscillator();
	const gain = ctx.createGain();
	osc.type = 'sine';
	osc.frequency.setValueAtTime(280, now);
	osc.frequency.exponentialRampToValueAtTime(640, now + 0.075);
	gain.gain.setValueAtTime(0.055, now);
	gain.gain.exponentialRampToValueAtTime(0.001, now + 0.085);
	osc.connect(gain);
	gain.connect(ctx.destination);
	osc.start(now);
	osc.stop(now + 0.09);
}

export function playPinSfx(): void {
	const ctx = getAudioContext();
	if (!ctx) return;
	const now = ctx.currentTime;
	const osc = ctx.createOscillator();
	const gain = ctx.createGain();
	osc.type = 'sine';
	osc.frequency.setValueAtTime(880, now);
	osc.frequency.exponentialRampToValueAtTime(660, now + 0.09);
	gain.gain.setValueAtTime(0.05, now);
	gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
	osc.connect(gain);
	gain.connect(ctx.destination);
	osc.start(now);
	osc.stop(now + 0.12);
}

export function playCorrectSfx(): void {
	const ctx = getAudioContext();
	if (!ctx) return;
	const now = ctx.currentTime;
	const notes = [523.25, 659.25, 783.99]; // C5, E5, G5
	notes.forEach((freq, i) => {
		const osc = ctx.createOscillator();
		const gain = ctx.createGain();
		osc.type = 'triangle';
		const t = now + i * 0.065;
		osc.frequency.setValueAtTime(freq, t);
		gain.gain.setValueAtTime(0.08, t);
		gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
		osc.connect(gain);
		gain.connect(ctx.destination);
		osc.start(t);
		osc.stop(t + 0.24);
	});
}

export function playErrorSfx(): void {
	const ctx = getAudioContext();
	if (!ctx) return;
	const now = ctx.currentTime;
	[210, 175].forEach((freq, i) => {
		const osc = ctx.createOscillator();
		const gain = ctx.createGain();
		osc.type = 'sawtooth';
		const t = now + i * 0.09;
		osc.frequency.setValueAtTime(freq, t);
		gain.gain.setValueAtTime(0.045, t);
		gain.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
		osc.connect(gain);
		gain.connect(ctx.destination);
		osc.start(t);
		osc.stop(t + 0.09);
	});
}

export function playStampThudSfx(): void {
	const ctx = getAudioContext();
	if (!ctx) return;
	const now = ctx.currentTime;

	// Heavy rubber stamp impact thud
	const bass = ctx.createOscillator();
	const bassGain = ctx.createGain();
	bass.type = 'sine';
	bass.frequency.setValueAtTime(135, now);
	bass.frequency.exponentialRampToValueAtTime(38, now + 0.16);
	bassGain.gain.setValueAtTime(0.24, now);
	bassGain.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
	bass.connect(bassGain);
	bassGain.connect(ctx.destination);
	bass.start(now);
	bass.stop(now + 0.2);

	// Editorial brass fanfare after impact
	const fanfare = [523.25, 659.25, 783.99, 1046.5];
	fanfare.forEach((freq, idx) => {
		const osc = ctx.createOscillator();
		const g = ctx.createGain();
		osc.type = 'triangle';
		const t = now + 0.11 + idx * 0.07;
		osc.frequency.setValueAtTime(freq, t);
		g.gain.setValueAtTime(0.075, t);
		g.gain.exponentialRampToValueAtTime(0.001, t + 0.34);
		osc.connect(g);
		g.connect(ctx.destination);
		osc.start(t);
		osc.stop(t + 0.36);
	});
}

export function playTimerBellSfx(): void {
	const ctx = getAudioContext();
	if (!ctx) return;
	const now = ctx.currentTime;
	[880, 1318.5].forEach((freq, idx) => {
		const osc = ctx.createOscillator();
		const gain = ctx.createGain();
		osc.type = 'sine';
		const t = now + idx * 0.12;
		osc.frequency.setValueAtTime(freq, t);
		gain.gain.setValueAtTime(0.11, t);
		gain.gain.exponentialRampToValueAtTime(0.001, t + 0.65);
		osc.connect(gain);
		gain.connect(ctx.destination);
		osc.start(t);
		osc.stop(t + 0.68);
	});
}
