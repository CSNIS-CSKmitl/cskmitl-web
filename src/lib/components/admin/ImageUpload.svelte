<script lang="ts">
  import { Upload, X, Image as ImageIcon } from '@lucide/svelte';

  let {
    file = $bindable<File | null>(null),
    currentUrl = '',
    label = 'อัปโหลดรูปภาพ'
  }: {
    file: File | null;
    currentUrl?: string;
    label?: string;
  } = $props();

  let dragging = $state(false);
  let inputEl: HTMLInputElement | undefined = $state();

  let previewUrl = $derived(file ? URL.createObjectURL(file) : currentUrl);

  function handleFiles(files: FileList | null) {
    const picked = files?.[0];
    if (picked && picked.type.startsWith('image/')) {
      file = picked;
    }
  }

  function clearFile() {
    file = null;
    if (inputEl) inputEl.value = '';
  }

  function formatSize(bytes: number) {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }
</script>

<div class="space-y-2">
  <input
    bind:this={inputEl}
    type="file"
    accept="image/*"
    class="hidden"
    onchange={(e) => handleFiles((e.currentTarget as HTMLInputElement).files)}
  />

  {#if previewUrl}
    <div class="relative overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--raised)]">
      <img src={previewUrl} alt="ตัวอย่างรูปภาพ" loading="lazy" decoding="async" class="h-40 w-full object-cover" />
      <div class="flex items-center justify-between gap-2 border-t border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs">
        <div class="flex min-w-0 items-center gap-2">
          <ImageIcon size={14} class="shrink-0 text-[var(--accent)]" />
          <span class="truncate font-medium text-[var(--text)]">
            {file ? file.name : 'รูปภาพปัจจุบัน'}
          </span>
          {#if file}
            <span class="shrink-0 text-[11px] text-[var(--text-muted)]">
              ({formatSize(file.size)})
            </span>
          {/if}
        </div>
        <div class="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onclick={() => inputEl?.click()}
            class="rounded-md border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-secondary)] hover:bg-[var(--raised)] hover:text-[var(--text)]"
          >
            เปลี่ยนรูป
          </button>
          {#if file}
            <button
              type="button"
              onclick={clearFile}
              aria-label="ล้างไฟล์ที่เลือก"
              class="inline-flex size-6 items-center justify-center rounded-md border border-[var(--border)] text-[var(--negative)] hover:bg-[var(--raised)]"
            >
              <X size={13} />
            </button>
          {/if}
        </div>
      </div>
    </div>
  {:else}
    <button
      type="button"
      onclick={() => inputEl?.click()}
      ondragover={(e) => {
        e.preventDefault();
        dragging = true;
      }}
      ondragleave={() => (dragging = false)}
      ondrop={(e) => {
        e.preventDefault();
        dragging = false;
        handleFiles(e.dataTransfer?.files || null);
      }}
      class="flex w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-4 py-6 text-center transition-colors {dragging
        ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
        : 'border-[var(--border)] bg-[var(--bg)] hover:border-[var(--accent)]/50 hover:bg-[var(--raised)]'}"
    >
      <div class="grid size-10 place-items-center rounded-full bg-[var(--accent-soft)] text-[var(--accent-ink)]">
        <Upload size={18} />
      </div>
      <div>
        <p class="text-xs font-medium text-[var(--text)]">{label}</p>
        <p class="mt-0.5 text-[11px] text-[var(--text-muted)]">
          คลิกเพื่อเลือกไฟล์ หรือลากรูปภาพมาวางที่นี่ (PNG, JPG, WEBP)
        </p>
      </div>
    </button>
  {/if}
</div>
