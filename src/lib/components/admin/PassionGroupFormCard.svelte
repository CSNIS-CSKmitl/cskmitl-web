<script lang="ts">
  let {
    editingId = null,
    name = $bindable(''),
    ownerName = $bindable(''),
    url = $bindable(''),
    description = $bindable(''),
    submitting = false,
    onSubmit,
    onCancel
  }: {
    editingId: string | null;
    name: string;
    ownerName: string;
    url: string;
    description: string;
    submitting: boolean;
    onSubmit: () => void | Promise<void>;
    onCancel: () => void;
  } = $props();
</script>

<section class="h-fit rounded-2xl border border-border bg-card p-6 shadow-sm">
  <div class="flex items-center justify-between border-b border-border pb-3">
    <h2 class="text-base font-bold text-card-foreground">
      {editingId ? 'แก้ไขกลุ่ม' : 'เพิ่มกลุ่มใหม่'}
    </h2>
    {#if editingId}
      <button
        type="button"
        onclick={onCancel}
        class="text-xs font-semibold text-muted-foreground hover:text-foreground"
      >
        ยกเลิก
      </button>
    {/if}
  </div>

  <form
    onsubmit={(event) => {
      event.preventDefault();
      onSubmit();
    }}
    class="mt-4 space-y-3.5"
  >
    <div>
      <label for="group-name-input" class="block text-xs font-semibold text-secondary-foreground">
        ชื่อกลุ่ม <span class="text-primary">*</span>
      </label>
      <input
        id="group-name-input"
        bind:value={name}
        placeholder="เช่น Cyber Security Club"
        required
        class="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
      />
    </div>

    <div>
      <label for="group-owner-input" class="block text-xs font-semibold text-secondary-foreground">
        ผู้ดูแล / ผู้ประสานงาน
      </label>
      <input
        id="group-owner-input"
        bind:value={ownerName}
        placeholder="เช่น Techasit"
        class="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
      />
    </div>

    <div>
      <label for="group-url-input" class="block text-xs font-semibold text-secondary-foreground">
        ลิงก์กลุ่ม (Discord, LINE, FB, Web)
      </label>
      <input
        id="group-url-input"
        bind:value={url}
        type="url"
        placeholder="https://..."
        class="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
      />
    </div>

    <div>
      <label for="group-desc-input" class="block text-xs font-semibold text-secondary-foreground">
        รายละเอียด
      </label>
      <textarea
        id="group-desc-input"
        bind:value={description}
        rows={4}
        placeholder="รายละเอียดกิจกรรม หรือกลุ่มเป้าหมาย..."
        class="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
      ></textarea>
    </div>

    <div class="flex gap-2">
      {#if editingId}
        <button
          type="button"
          onclick={onCancel}
          class="w-1/3 rounded-lg border border-border py-2.5 text-xs font-semibold text-secondary-foreground transition hover:bg-muted"
        >
          ยกเลิก
        </button>
      {/if}
      <button
        type="submit"
        disabled={submitting}
        class="flex-1 rounded-lg bg-primary py-2.5 text-xs font-semibold text-primary-foreground transition hover:opacity-90 disabled:opacity-50"
      >
        {#if submitting}
          กำลังบันทึก...
        {:else if editingId}
          บันทึกการแก้ไข
        {:else}
          เพิ่ม Passion Group
        {/if}
      </button>
    </div>
  </form>
</section>
