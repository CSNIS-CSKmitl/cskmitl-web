<script lang="ts">
  import { Skeleton } from '$lib/components/ui';
  import PassionGroupCard from './PassionGroupCard.svelte';
  import PassionGroupModal from './PassionGroupModal.svelte';
  import { extractErrorMessage } from '$lib/error';
  import { Search, Plus } from '@lucide/svelte';

  let {
    groups = $bindable<any[]>([]),
    loading = false,
    onReload,
    onNotify
  }: {
    groups: any[];
    loading: boolean;
    onReload: () => Promise<void>;
    onNotify: (type: 'success' | 'error', text: string) => void;
  } = $props();

  let searchGroup = $state('');
  let modalRef: PassionGroupModal | undefined = $state();

  let filtered = $derived(
    groups.filter((g) => {
      const term = searchGroup.toLowerCase();
      const gName = (g.name || g.title || '').toLowerCase();
      const desc = (g.description || g.detail || '').toLowerCase();
      const ownerName = (g.owner_name || '').toLowerCase();
      return gName.includes(term) || desc.includes(term) || ownerName.includes(term);
    })
  );

  export function openAdd() {
    modalRef?.openAdd();
  }

  async function remove(id: string, groupName: string) {
    if (!confirm(`คุณต้องการลบ Passion Group "${groupName}" ใช่หรือไม่?`)) return;
    try {
      const res = await fetch('/api/passion-group', {
        method: 'DELETE',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ id })
      });
      if (res.ok) {
        onNotify('success', `ลบกลุ่ม "${groupName}" เรียบร้อยแล้ว`);
        groups = groups.filter((g) => g.id !== id);
      } else {
        const data = await res.json().catch(() => ({}));
        onNotify('error', extractErrorMessage(data, 'ลบไม่สำเร็จ หรือไม่มีสิทธิ์ admin'));
      }
    } catch (err) {
      console.error('[AdminPassionGroups] delete failed:', err);
      onNotify('error', 'เกิดข้อผิดพลาดในการลบข้อมูล');
    }
  }
</script>

<div>
  <div class="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
    <div class="relative w-full max-w-xs">
      <Search class="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[var(--text-muted)]" />
      <input
        bind:value={searchGroup}
        type="text"
        placeholder="ค้นหากลุ่มหรือผู้ดูแล..."
        class="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] py-2 pl-9 pr-3 text-xs font-medium text-[var(--text)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none focus:ring-1 focus:ring-[var(--accent)]"
      />
    </div>

    <button
      type="button"
      onclick={openAdd}
      class="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[var(--accent)] px-3.5 py-2 text-xs font-semibold text-white transition hover:opacity-90"
    >
      <Plus size={14} />
      เพิ่ม Passion Group
    </button>
  </div>

  {#if loading}
    <Skeleton count={3} variant="card" />
  {:else if filtered.length === 0}
    <div class="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface)] py-12 text-center">
      <p class="text-sm text-[var(--text-muted)]">
        {searchGroup ? 'ไม่พบกลุ่มที่ตรงกับคำค้นหา' : 'ยังไม่มีข้อมูล Passion Group ในระบบ'}
      </p>
      {#if !searchGroup}
        <button
          type="button"
          onclick={openAdd}
          class="mt-3 text-xs font-semibold text-[var(--accent-ink)] hover:underline"
        >
          + เพิ่ม Passion Group กลุ่มแรก
        </button>
      {/if}
    </div>
  {:else}
    <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {#each filtered as group (group.id)}
        <PassionGroupCard
          {group}
          onEdit={(g) => modalRef?.openEdit(g)}
          onDelete={remove}
        />
      {/each}
    </div>
  {/if}
</div>

<PassionGroupModal bind:this={modalRef} onSaved={onReload} {onNotify} />
