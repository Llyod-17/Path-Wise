export type ToastTone = 'info' | 'success' | 'gold';

export interface ToastItem {
	id: number;
	message: string;
	tone: ToastTone;
}

class ToastStore {
	items = $state<ToastItem[]>([]);
	private seq = 1;

	push(message: string, tone: ToastTone = 'success', durationMs = 2600) {
		const id = this.seq++;
		this.items = [...this.items.slice(-2), { id, message, tone }];
		if (typeof window !== 'undefined') {
			window.setTimeout(() => {
				this.dismiss(id);
			}, durationMs);
		}
	}

	dismiss(id: number) {
		this.items = this.items.filter((t) => t.id !== id);
	}
}

export const toasts = new ToastStore();
