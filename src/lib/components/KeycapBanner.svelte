<script lang="ts">
  import { Terminal, Sparkles } from '@lucide/svelte';

  type KeyId = 'ctrl' | 'alt' | 'run';

  let activeKey = $state<KeyId>('ctrl');

  const keyMessages: Record<KeyId, { cmd: string; output: string }> = {
    ctrl: {
      cmd: 'ctrl --focus "computer-science"',
      output: 'วิทยาการคอมพิวเตอร์ สจล. · สร้างพื้นฐานที่แข็งแกร่งสู่นักพัฒนาตัวจริง'
    },
    alt: {
      cmd: 'alt --explore "passion-groups"',
      output: 'ต่อยอดไอเดียผ่านชมรม แล็บวิจัย และโปรเจกต์ลงมือทำจริง'
    },
    run: {
      cmd: 'run build("future")',
      output: 'พร้อมก้าวสู่สายงาน Software, AI, Security และ Cloud'
    }
  };

  function pressKey(id: KeyId) {
    activeKey = id;
  }

  function handleWindowKeydown(e: KeyboardEvent) {
    if (e.key === 'Control') activeKey = 'ctrl';
    else if (e.key === 'Alt') activeKey = 'alt';
    else if (e.key === 'Shift') activeKey = 'run';
  }
</script>

<svelte:window onkeydown={handleWindowKeydown} />

<section class="relative overflow-hidden border-b border-[var(--border)] bg-[var(--surface)]">
  <!-- Subtle dot grid -->
  <div
    class="pointer-events-none absolute inset-0 opacity-50"
    style="background-image: radial-gradient(var(--border) 1.25px, transparent 1.25px); background-size: 20px 20px;"
  ></div>

  <div class="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
    <div class="grid items-center gap-8 lg:grid-cols-[1.2fr_0.8fr]">
      <!-- Interactive Keycap Typography -->
      <div class="space-y-4">
        <div class="flex flex-wrap items-center gap-3 sm:gap-4">
          <button
            type="button"
            onclick={() => pressKey('ctrl')}
            class="inline-flex h-12 min-w-[5.25rem] items-center justify-center rounded-xl border px-4 font-mono text-lg font-bold tracking-tight transition-all sm:h-14 sm:min-w-[6rem] sm:text-xl {activeKey === 'ctrl'
              ? 'translate-y-0.5 border-[var(--accent-ink)] bg-[var(--accent)] text-white shadow-[0_2px_0_0_var(--accent-ink)]'
              : 'border-[var(--accent-ink)] bg-[var(--accent)] text-white shadow-[0_5px_0_0_var(--accent-ink)] hover:-translate-y-0.5'}"
          >
            Ctrl
          </button>
          <span class="text-2xl font-bold tracking-tight text-[var(--text)] sm:text-4xl">
            your logic
          </span>
        </div>

        <div class="flex flex-wrap items-center gap-3 sm:gap-4">
          <button
            type="button"
            onclick={() => pressKey('alt')}
            class="inline-flex h-12 min-w-[5.25rem] items-center justify-center rounded-xl border px-4 font-mono text-lg font-bold tracking-tight transition-all sm:h-14 sm:min-w-[6rem] sm:text-xl {activeKey === 'alt'
              ? 'translate-y-0.5 border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-ink)] shadow-[0_2px_0_0_var(--border)]'
              : 'border-[var(--border)] bg-[var(--bg)] text-[var(--text)] shadow-[0_5px_0_0_var(--border)] hover:-translate-y-0.5'}"
          >
            Alt
          </button>
          <span class="text-2xl font-bold tracking-tight text-[var(--text)] sm:text-4xl">
            your vision
          </span>
        </div>

        <div class="flex flex-wrap items-center gap-3 sm:gap-4">
          <button
            type="button"
            onclick={() => pressKey('run')}
            class="inline-flex h-12 items-center justify-center gap-1.5 rounded-xl border px-4 font-mono text-lg font-bold tracking-tight transition-all sm:h-14 sm:px-5 sm:text-xl {activeKey === 'run'
              ? 'translate-y-0.5 border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-ink)] shadow-[0_2px_0_0_var(--border)]'
              : 'border-[var(--border)] bg-[var(--bg)] text-[var(--text)] shadow-[0_5px_0_0_var(--border)] hover:-translate-y-0.5'}"
          >
            <span>⇧</span>
            <span>Shift</span>
          </button>
          <span class="text-2xl font-bold tracking-tight text-[var(--text)] sm:text-4xl">
            into
          </span>
          <code class="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 font-mono text-base font-medium sm:text-xl">
            <span class="text-[var(--accent-ink)]">build</span><span class="text-[var(--text-muted)]">(</span><span class="text-[var(--positive)]">"future"</span><span class="text-[var(--text-muted)]">)</span>
          </code>
        </div>
      </div>

      <!-- Mini Interactive Terminal Card -->
      <div class="rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-5 shadow-sm">
        <div class="mb-3 flex items-center justify-between border-b border-[var(--border)] pb-3">
          <div class="flex items-center gap-2 font-mono text-xs text-[var(--text-muted)]">
            <Terminal size={14} class="text-[var(--accent)]" />
            <span>cs-kmitl ~ zsh</span>
          </div>
          <span class="inline-flex items-center gap-1 rounded-full bg-[var(--accent-soft)] px-2 py-0.5 text-[10px] font-medium text-[var(--accent-ink)]">
            <Sparkles size={10} />
            กดปุ่มบนคีย์บอร์ดได้
          </span>
        </div>

        <div class="space-y-2 font-mono text-xs">
          <p class="text-[var(--text-muted)]">
            <span class="text-[var(--accent)]">$</span> {keyMessages[activeKey].cmd}
          </p>
          <p class="font-sans text-sm leading-relaxed text-[var(--text)]">
            {keyMessages[activeKey].output}
          </p>
        </div>
      </div>
    </div>
  </div>
</section>
