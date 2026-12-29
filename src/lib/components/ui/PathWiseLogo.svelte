<script lang="ts">
	interface Props {
		variant?: 'lockup' | 'mark' | 'seal';
		tag?: string;
		size?: 'sm' | 'md' | 'lg';
		dark?: boolean;
	}

	let { variant = 'lockup', tag = 'ATLAS 26', size = 'md', dark = false }: Props = $props();

	let markPx = $derived(size === 'sm' ? 32 : size === 'lg' ? 46 : 36);
	let wordmarkClass = $derived(
		size === 'sm'
			? 'text-[24px] sm:text-[28px]'
			: size === 'lg'
				? 'text-[34px] md:text-[46px]'
				: 'text-[24px] sm:text-[32px] xl:text-[40px]'
	);
</script>

{#if variant === 'seal'}
	<!-- OFFICIAL ARCHIVAL SEAL (Passport Credential & Print/PDF Ready) -->
	<div
		class="pw-riso-hover inline-flex flex-col items-center justify-center rounded-full border-2 border-dashed p-2.5 text-center {dark
			? 'border-accent bg-surface-dark/90 text-on-surface-dark'
			: 'border-outline bg-surface-card text-on-surface'}"
		aria-label="PathWise Official Expedition Seal"
	>
		<div
			class="flex h-32 w-32 flex-col items-center justify-center rounded-full border p-2.5 {dark
				? 'border-outline-subtle/50'
				: 'border-outline'}"
		>
			<span
				class="pw-mono whitespace-nowrap text-[8px] font-bold uppercase tracking-[0.12em] text-accent"
			>
				PATHWISE · 26
			</span>

			<svg
				viewBox="0 0 64 64"
				width="54"
				height="54"
				fill="none"
				aria-hidden="true"
				class="my-1 shrink-0"
			>
				<path
					d="M4 4 H60 V37 A5 5 0 0 0 60 47 V60 H4 V47 A5 5 0 0 0 4 37 Z"
					fill="#191919"
					stroke={dark ? '#D8F36A' : '#191919'}
					stroke-width="2.2"
				/>
				<circle cx="38" cy="23" r="12.5" stroke="#304FFE" stroke-width="3" />
				<path d="M38 10 V36 M25 23 H51" stroke="#304FFE" stroke-width="2" opacity="0.85" />
				<path d="M11 11 H15 M13 9 V13" stroke="#F3EBDD" stroke-width="1.6" />
				<path
					d="M17 36 V14 H30.5 C35.5 14 37.5 17 37.5 20.5 C37.5 24 35 27 30.5 27 H21"
					stroke="#FF5938"
					stroke-width="5"
					stroke-linecap="square"
				/>
				<path
					d="M32 25 L47 13 M38.5 13 H47 V21.5"
					stroke="#FF5938"
					stroke-width="4"
					stroke-linecap="square"
				/>
				<circle cx="48" cy="13" r="4.2" fill="#D8F36A" stroke="#191919" stroke-width="1.8" />
				<line
					x1="10"
					y1="42"
					x2="54"
					y2="42"
					stroke="#F3EBDD"
					stroke-width="1.8"
					stroke-dasharray="3.5 2.5"
					opacity="0.75"
				/>
				<rect x="12" y="48" width="16" height="6" fill="#FF5938" />
				<rect x="33" y="48" width="3" height="6" fill="#F3EBDD" />
				<rect x="38" y="48" width="5" height="6" fill="#F3EBDD" />
				<rect x="45" y="48" width="2.5" height="6" fill="#D8F36A" />
				<rect x="49.5" y="48" width="3.5" height="6" fill="#F3EBDD" />
			</svg>

			<span class="pw-mono text-[7px] font-bold uppercase tracking-[0.12em] opacity-80">
				OFFICIAL ATLAS
			</span>
		</div>
	</div>
{:else}
	<!-- HYBRID A+B+C MARK (+ OPTIONAL EDITORIAL LOCKUP) -->
	<span class="pw-logo-group inline-flex shrink-0 items-center gap-2 sm:gap-2.5">
		<span class="pw-logo-emblem inline-flex shrink-0 items-center justify-center">
			<svg
				viewBox="0 0 64 64"
				width={markPx}
				height={markPx}
				fill="none"
				aria-hidden="true"
				class="block shrink-0"
			>
				<!-- Hybrid C: Notched Boarding Ticket Monolith -->
				<path
					d="M3 3 H61 V36.5 A5.5 5.5 0 0 0 61 47.5 V61 H3 V47.5 A5.5 5.5 0 0 0 3 36.5 Z"
					fill="#191919"
					stroke="#191919"
					stroke-width="2"
				/>

				<!-- Hybrid B: Risograph Atlas Blue Meridian Seal + Coordinate Crosshair -->
				<circle cx="38.5" cy="23" r="12.5" stroke="#304FFE" stroke-width="3" />
				<path d="M38.5 10 V36 M26 23 H51" stroke="#304FFE" stroke-width="2" opacity="0.85" />

				<!-- Risograph Registration Crop Mark (+) -->
				<path d="M9.5 10.5 H14.5 M12 8 V13" stroke="#F3EBDD" stroke-width="1.6" />

				<!-- Hybrid A: Expedition Orange P-Route Bearing Arrow -->
				<path
					d="M17 36 V14 H30.5 C35.5 14 37.5 17 37.5 20.5 C37.5 24 35 27 30.5 27 H21"
					stroke="#FF5938"
					stroke-width="5.2"
					stroke-linecap="square"
					stroke-linejoin="miter"
				/>
				<path
					d="M31.5 25.5 L47 13 M38.5 13 H47 V21.5"
					stroke="#FF5938"
					stroke-width="4.2"
					stroke-linecap="square"
					stroke-linejoin="miter"
				/>

				<!-- Hybrid A: Signal Lime Active Checkpoint Dot -->
				<circle cx="48" cy="13" r="4.4" fill="#D8F36A" stroke="#191919" stroke-width="1.8" />

				<!-- Hybrid C: Perforated Stub Divider + Archival Barcode -->
				<line
					x1="9.5"
					y1="42"
					x2="54.5"
					y2="42"
					stroke="#F3EBDD"
					stroke-width="1.8"
					stroke-dasharray="3.5 2.5"
					opacity="0.72"
				/>
				<rect x="11.5" y="48" width="16.5" height="6.5" fill="#FF5938" />
				<rect x="33" y="48" width="2.8" height="6.5" fill="#F3EBDD" />
				<rect x="38" y="48" width="5" height="6.5" fill="#F3EBDD" />
				<rect x="45.2" y="48" width="2.4" height="6.5" fill="#D8F36A" />
				<rect x="49.5" y="48" width="3.5" height="6.5" fill="#F3EBDD" />
			</svg>
		</span>

		{#if variant === 'lockup'}
			<span class="flex items-center gap-2">
				<span
					class="pw-display leading-none tracking-tight {wordmarkClass} {dark
						? 'text-on-surface-dark'
						: 'text-on-surface'}"
				>
					PATHWISE
				</span>
				{#if tag}
					<span
						class="pw-mono hidden border-2 border-outline bg-primary px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-on-primary shadow-[2px_2px_0px_#191919] 2xl:inline-block"
					>
						{tag}
					</span>
				{/if}
			</span>
		{/if}
	</span>
{/if}
