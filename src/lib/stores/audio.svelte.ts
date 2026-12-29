import {
	initVoices,
	playCorrectSfx,
	playErrorSfx,
	playFlipSfx,
	playPinSfx,
	playStampThudSfx,
	playTapSfx,
	playTimerBellSfx,
	speakText,
	stopSpeaking,
	updateActiveSpeechRate
} from '#lib/utils/audio';

const SFX_KEY = 'pathwise_sfx_enabled_v1';

class AudioStore {
	sfxEnabled = $state(true);
	speakingId = $state<string | null>(null);
	speechRate = $state<0.72 | 1>(1);
	unsupportedNotice = $state(false);
	private initialized = false;

	init() {
		if (this.initialized || typeof window === 'undefined') return;
		this.initialized = true;
		initVoices();
		try {
			const stored = window.localStorage.getItem(SFX_KEY);
			if (stored === 'false') this.sfxEnabled = false;
		} catch {
			// Ignore storage errors
		}
	}

	toggleSfx() {
		this.sfxEnabled = !this.sfxEnabled;
		if (typeof window !== 'undefined') {
			try {
				window.localStorage.setItem(SFX_KEY, String(this.sfxEnabled));
			} catch {
				// Ignore
			}
		}
		if (this.sfxEnabled) playTapSfx();
	}

	toggleSpeed() {
		this.speechRate = this.speechRate === 1 ? 0.72 : 1;
		updateActiveSpeechRate(this.speechRate);
		this.tap();
	}

	speak(id: string, text: string, lang: string) {
		this.unsupportedNotice = false;
		if (this.speakingId === id) {
			this.stopSpeech();
			return;
		}
		this.speakingId = id;
		const ok = speakText({
			text,
			lang,
			rate: this.speechRate,
			onStart: () => {
				this.speakingId = id;
			},
			onEnd: () => {
				if (this.speakingId === id) this.speakingId = null;
			},
			onUnsupported: () => {
				this.speakingId = null;
				this.unsupportedNotice = true;
				this.tap();
			}
		});
		if (!ok) {
			this.speakingId = null;
		}
	}

	stopSpeech() {
		stopSpeaking();
		this.speakingId = null;
	}

	tap() {
		if (this.sfxEnabled) playTapSfx();
	}

	flip() {
		if (this.sfxEnabled) playFlipSfx();
	}

	pin() {
		if (this.sfxEnabled) playPinSfx();
	}

	correct() {
		if (this.sfxEnabled) playCorrectSfx();
	}

	error() {
		if (this.sfxEnabled) playErrorSfx();
	}

	stamp() {
		if (this.sfxEnabled) playStampThudSfx();
	}

	bell() {
		if (this.sfxEnabled) playTimerBellSfx();
	}
}

export const audio = new AudioStore();
