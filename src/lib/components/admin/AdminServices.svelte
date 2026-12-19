<script lang="ts">
  import AdminModal from './AdminModal.svelte';
  import { Skeleton } from '#lib/components/ui';
  import { extractErrorMessage } from '#lib/error';
  import { Search, Plus, Pencil, Trash2, ArrowUpRight } from '@lucide/svelte';

  let {
    services = $bindable<any[]>([]),
    loading = false,
    onReload,
    onNotify
  }: {
    services: any[];
    loading: boolean;
    onReload: () => Promise<void>;
    onNotify: (type: 'success' | 'error', text: string) => void;
  } = $props();

  let searchService = $state('');
  let filterType = $state('ทั้งหมด');
  let showModal = $state(false);
  let editingId = $state<string | null>(null);
  let name = $state('');
  let description = $state('');
  let url = $state('');
  let type = $state('Web app');
  let status = $state('พร้อมใช้งาน');
  let submitting = $state(false);

  const serviceTypes = ['Web app', 'Backend', 'Mobile', 'Infrastructure'];
  const serviceStatuses = ['พร้อมใช้งาน', 'กำลังพัฒนา', 'ปิดปรับปรุง'];

  function actor(record: any, field: 'created_by' | 'updated_by') {
    const expanded = record.expand?.[field];
    return expanded?.name || expanded?.email || record[field] || '-';
  }

  let filtered = $derived(
    services.filter((s) => {
      const term = searchService.toLowerCase();
      const matchesType = filterType === 'ทั้งหมด' || s.type === filterType;
      const matchesSearch =
        (s.name || '').toLowerCase().includes(term) ||
        (s.description || '').toLowerCase().includes(term);
      return matchesType && matchesSearch;
    })
  );

  export function openAdd() {
    editingId = null;
    name = '';
    description = '';
    url = '';
    type = 'Web app';
    status = 'พร้อมใช้งาน';
    showModal = true;
  }

  function openEdit(service: any) {
    editingId = service.id;
    name = service.name || '';
    description = service.description || '';
    url = service.url || '';
    type = service.type || 'Web app';
    status = service.status || 'พร้อมใช้งาน';
    showModal = true;
  }

  async function save(e: SubmitEvent) {
    e.preventDefault();
    if (!name.trim()) {
      onNotify('error', 'กรุณาระบุชื่อบริการ');
      return;
    }
    submitting = true;
    try {
      const payload = {
        name: name.trim(),
        description: description.trim(),
        type,
        status,
        url: url.trim() || undefined
      };
      const isEdit = Boolean(editingId);
      const res = await fetch('/api/services', {
        method: isEdit ? 'PATCH' : 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(isEdit ? { id: editingId, ...payload } : payload)
      });
      if (res.ok) {
        onNotify('success', isEdit ? `แก้ไขบริการ "${name}" เรียบร้อยแล้ว` : `เพิ่มบริการ "${name}" เรียบร้อยแล้ว`);
        showModal = false;
        await onReload();
      } else {
        const data = await res.json().catch(() => ({}));
        onNotify('error', extractErrorMessage(data, 'บันทึกบริการไม่สำเร็จ'));
      }
    } catch (err) {
      console.error('[AdminServices] save failed:', err);
      onNotify('error', 'เกิดข้อผิดพลาดในการเชื่อมต่อ');
    } finally {
      submitting = false;
    }
  }

  async function remove(id: string, serviceName: string) {
    if (!confirm(`คุณต้องการลบบริการ "${serviceName}" ใช่หรือไม่?`)) return;
    try {
      const res = await fetch('/api/services', {
        method: 'DELETE',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ id })
      });
      if (res.ok) {
        onNotify('success', `ลบบริการ "${serviceName}" เรียบร้อยแล้ว`);
        services = services.filter((s) => s.id !== id);
      } else {
        const data = await res.json().catch(() => ({}));
        onNotify('error', extractErrorMessage(data, 'ลบไม่สำเร็จ'));
      }
    } catch (err) {
      console.error('[AdminServices] delete failed:', err);
      onNotify('error', 'เกิดข้อผิดพลาดในการลบ');
    }
  }
</script>

<div>
  <div class="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
    <div class="flex flex-1 flex-wrap items-center gap-2">
      <div class="relative w-full max-w-xs">
        <Search class="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[var(--text-muted)]" />
        <input
          bind:value={searchService}
          type="text"
          placeholder="ค้นหาบริการ..."
          class="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] py-2 pl-9 pr-3 text-xs font-medium text-[var(--text)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none focus:ring-1 focus:ring-[var(--accent)]"
        />
      </div>

      <div class="flex flex-wrap gap-1">
        {#each ['ทั้งหมด', ...serviceTypes] as typeOpt}
          <button
            type="button"
            onclick={() => (filterType = typeOpt)}
            class="rounded-lg px-2.5 py-1.5 text-xs font-semibold transition {filterType === typeOpt
              ? 'bg-[var(--accent)] text-white'
              : 'border border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] hover:border-[var(--accent)]'}"
          >
            {typeOpt}
          </button>
        {/each}
      </div>
    </div>

    <button
      type="button"
      onclick={openAdd}
      class="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[var(--accent)] px-3.5 py-2 text-xs font-semibold text-white transition hover:opacity-90"
    >
      <Plus size={14} />
      เพิ่มบริการใหม่
    </button>
  </div>

  {#if loading}
    <Skeleton count={3} variant="card" />
  {:else if filtered.length === 0}
    <div class="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface)] py-12 text-center">
      <p class="text-sm text-[var(--text-muted)]">ไม่พบบริการในระบบ</p>
      <button
        type="button"
        onclick={openAdd}
        class="mt-3 text-xs font-semibold text-[var(--accent-ink)] hover:underline"
      >
        + เพิ่มบริการใหม่
      </button>
    </div>
  {:else}
    <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {#each filtered as service (service.id)}
        <div class="flex flex-col justify-between rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
          <div>
            <div class="flex items-start justify-between gap-2">
              <div>
                <h3 class="font-bold text-[var(--text)]">{service.name}</h3>
                <div class="mt-1 flex items-center gap-2">
                  <span class="rounded bg-[var(--raised)] px-2 py-0.5 text-[10px] font-semibold text-[var(--text-secondary)]">
                    {service.type}
                  </span>
                  {#if service.status}
                    <span class="flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
                      <span
                        class="size-2 rounded-full {service.status === 'พร้อมใช้งาน'
                          ? 'bg-success'
                          : service.status === 'กำลังพัฒนา'
                            ? 'bg-warning'
                            : 'bg-destructive'}"
                      ></span>
                      <span>{service.status}</span>
                    </span>
                  {/if}
                </div>
              </div>

              <div class="flex items-center gap-1">
                <button
                  type="button"
                  onclick={() => openEdit(service)}
                  title="แก้ไขบริการนี้"
                  aria-label="แก้ไขบริการนี้"
                  class="rounded-lg p-1.5 text-[var(--text-muted)] transition hover:bg-[var(--raised)] hover:text-[var(--text-secondary)]"
                >
                  <Pencil size={15} />
                </button>
                <button
                  type="button"
                  onclick={() => remove(service.id, service.name)}
                  title="ลบบริการ"
                  aria-label="ลบบริการ"
                  class="rounded-lg p-1.5 text-muted-foreground transition hover:bg-destructive/10 hover:text-destructive"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>

            <p class="mt-3 text-xs leading-relaxed text-[var(--text-muted)]">
              {service.description || 'ไม่มีรายละเอียด'}
            </p>
            <p class="mt-2 text-[10px] text-[var(--text-muted)]">
              เพิ่มโดย {actor(service, 'created_by')} · แก้ไขโดย {actor(service, 'updated_by')}
            </p>
          </div>

          <div class="mt-4 flex items-center justify-between border-t border-[var(--border)] pt-3 text-xs">
            {#if service.url}
              <a
                href={service.url}
                target="_blank"
                rel="noreferrer"
                class="inline-flex items-center gap-1 font-semibold text-[var(--accent-ink)] hover:underline"
              >
                เปิด URL
                <ArrowUpRight size={13} />
              </a>
            {:else}
              <span class="text-[var(--text-muted)]">ไม่มี URL</span>
            {/if}

            <span class="font-mono text-[10px] text-[var(--text-muted)]">
              {service.id ? service.id.slice(0, 6) : ''}
            </span>
          </div>
        </div>
      {/each}
    </div>
  {/if}
</div>

<AdminModal bind:open={showModal} title={editingId ? 'แก้ไขบริการ' : 'เพิ่มบริการใหม่'} formId="serviceForm" saving={submitting}>
  <form id="serviceForm" onsubmit={save} class="space-y-3.5">
    <div>
      <label for="svc-name" class="mb-1 block font-medium">ชื่อบริการ *</label>
      <input
        id="svc-name"
        type="text"
        bind:value={name}
        required
        class="h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3"
      />
    </div>
    <div class="grid gap-3 sm:grid-cols-2">
      <div>
        <label for="svc-type" class="mb-1 block font-medium">ประเภท</label>
        <select
          id="svc-type"
          bind:value={type}
          class="h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3"
        >
          {#each serviceTypes as t}
            <option value={t}>{t}</option>
          {/each}
        </select>
      </div>
      <div>
        <label for="svc-status" class="mb-1 block font-medium">สถานะ</label>
        <select
          id="svc-status"
          bind:value={status}
          class="h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3"
        >
          {#each serviceStatuses as st}
            <option value={st}>{st}</option>
          {/each}
        </select>
      </div>
    </div>
    <div>
      <label for="svc-url" class="mb-1 block font-medium">URL</label>
      <input
        id="svc-url"
        type="url"
        bind:value={url}
        placeholder="https://..."
        class="h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3"
      />
    </div>
    <div>
      <label for="svc-desc" class="mb-1 block font-medium">รายละเอียด</label>
      <textarea
        id="svc-desc"
        bind:value={description}
        rows="3"
        class="w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] p-3"
      ></textarea>
    </div>
  </form>
</AdminModal>
