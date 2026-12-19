<script lang="ts">
  import emblaCarouselSvelte from 'embla-carousel-svelte';
  import type { EmblaCarouselType } from 'embla-carousel';
  import { ChevronLeft, ChevronRight, ArrowUpRight, Sparkles } from '@lucide/svelte';
  import type { HeroSlide } from '#lib/types';

  let { slides = [], badge = '' }: { slides: HeroSlide[]; badge?: string } = $props();

  let emblaApi: EmblaCarouselType | undefined;
  let selectedIndex = $state(0);
  let intervalId: ReturnType<typeof setInterval> | null = null;

  function onInit(event: CustomEvent<EmblaCarouselType>) {
    emblaApi = event.detail;
    selectedIndex = emblaApi.selectedScrollSnap();
    emblaApi.on('select', () => {
      if (emblaApi) selectedIndex = emblaApi.selectedScrollSnap();
    });

    if (slides.length > 1) {
      if (intervalId) clearInterval(intervalId);
      intervalId = setInterval(() => {
        emblaApi?.scrollNext();
      }, 6000);
    }
  }

  function prev() {
    emblaApi?.scrollPrev();
  }

  function next() {
    emblaApi?.scrollNext();
  }

  function goTo(idx: number) {
    emblaApi?.scrollTo(idx);
  }
</script>

{#if slides.length === 0}
  <section class="relative overflow-hidden border-b border-[var(--border)] bg-[var(--surface)]">
    <div class="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28">
      <div class="max-w-2xl space-y-4">
        {#if badge}
          <span
            class="inline-flex items-center gap-1.5 rounded-full border border-[var(--accent)]/30 bg-[var(--accent-soft)] px-3 py-1 text-xs font-medium text-[var(--accent-ink)]"
          >
            <Sparkles size={13} />
            {badge}
          </span>
        {/if}
        <h1 class="text-3xl font-bold tracking-tight text-[var(--text)] sm:text-5xl">
          ภาควิชาวิทยาการคอมพิวเตอร์ สจล.
        </h1>
        <p class="text-sm text-[var(--text-secondary)] sm:text-base">
          ยังไม่มีสไลด์ในระบบ สามารถเพิ่ม Hero Slider ได้ที่หน้า Admin
        </p>
        <div class="flex flex-wrap gap-3 pt-2">
          <a
            href="/services"
            class="inline-flex items-center gap-2 rounded-lg bg-[var(--accent)] px-4 py-2.5 text-sm font-medium text-white transition-opacity hover:opacity-90"
          >
            <span>เข้าสู่ Services Portal</span>
            <ArrowUpRight size={16} />
          </a>
          <a
            href="/news"
            class="inline-flex items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-4 py-2.5 text-sm font-medium text-[var(--text)] transition-colors hover:bg-[var(--raised)]"
          >
            <span>ข่าวสารและประชาสัมพันธ์</span>
          </a>
        </div>
      </div>
    </div>
  </section>
{:else}
  <section class="relative overflow-hidden border-b border-[var(--border)] bg-zinc-950 text-white">
    <div
      class="overflow-hidden"
      use:emblaCarouselSvelte={{ options: { loop: slides.length > 1 }, plugins: [] }}
      onemblaInit={onInit}
    >
      <div class="flex">
        {#each slides as slide, i (slide.id)}
          <div class="relative min-w-0 flex-[0_0_100%]">
            <div class="relative flex min-h-[340px] items-center sm:min-h-[480px]">
              {#if slide.image_url}
                <img
                  src={slide.image_url}
                  alt={slide.title}
                  loading={i === 0 ? 'eager' : 'lazy'}
                  decoding="async"
                  class="absolute inset-0 h-full w-full object-cover"
                />
                <div
                  class="absolute inset-0 bg-gradient-to-r from-zinc-950/90 via-zinc-950/65 to-zinc-950/35"
                ></div>
              {:else}
                <div
                  class="absolute inset-0 bg-gradient-to-br from-zinc-900 via-zinc-950 to-orange-950/50"
                ></div>
              {/if}

              <div class="relative z-10 mx-auto w-full max-w-7xl px-6 py-14 sm:px-14">
                <div class="max-w-2xl space-y-4">
                  {#if badge}
                    <span
                      class="inline-flex items-center gap-1.5 rounded-full border border-orange-500/40 bg-orange-500/15 px-3 py-1 text-xs font-medium text-orange-300"
                    >
                      {badge}
                    </span>
                  {/if}
                  <h1 class="text-3xl font-bold leading-tight tracking-tight sm:text-5xl">
                    {slide.title}
                  </h1>
                  {#if slide.subtitle}
                    <p class="text-base leading-relaxed text-zinc-200 sm:text-lg">
                      {slide.subtitle}
                    </p>
                  {/if}
                  {#if slide.cta_text && slide.cta_url}
                    <div class="pt-2">
                      <a
                        href={slide.cta_url}
                        class="inline-flex items-center gap-2 rounded-lg bg-[var(--accent)] px-5 py-2.5 text-sm font-medium text-white shadow-lg transition-opacity hover:opacity-90"
                      >
                        <span>{slide.cta_text}</span>
                        <ArrowUpRight size={16} />
                      </a>
                    </div>
                  {/if}
                </div>
              </div>
            </div>
          </div>
        {/each}
      </div>
    </div>

    {#if slides.length > 1}
      <button
        type="button"
        onclick={prev}
        aria-label="สไลด์ก่อนหน้า"
        class="absolute left-3 top-1/2 z-20 hidden size-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/40 text-white backdrop-blur transition-colors hover:bg-black/65 sm:inline-flex"
      >
        <ChevronLeft size={20} />
      </button>
      <button
        type="button"
        onclick={next}
        aria-label="สไลด์ถัดไป"
        class="absolute right-3 top-1/2 z-20 hidden size-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/40 text-white backdrop-blur transition-colors hover:bg-black/65 sm:inline-flex"
      >
        <ChevronRight size={20} />
      </button>

      <div class="absolute bottom-5 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2">
        {#each slides as _, i}
          <button
            type="button"
            onclick={() => goTo(i)}
            aria-label={`สไลด์ที่ ${i + 1}`}
            class="h-2 rounded-full transition-all {selectedIndex === i
              ? 'w-7 bg-[var(--accent)]'
              : 'w-2 bg-white/45 hover:bg-white/75'}"
          ></button>
        {/each}
      </div>
    {/if}
  </section>
{/if}
