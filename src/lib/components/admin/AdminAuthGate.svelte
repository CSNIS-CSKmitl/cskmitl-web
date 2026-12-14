<script lang="ts">
  let { message = 'กรุณาเข้าสู่ระบบ Admin ก่อนจัดการข้อมูล' }: { message?: string } = $props();
</script>

<div class="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-10 text-center">
  <p class="text-sm text-[var(--text-secondary)]">{message}</p>
  <a
    href="/admin"
    class="mt-4 inline-flex rounded-lg bg-[var(--accent)] px-4 py-2 text-xs font-medium text-white hover:opacity-90"
  >
    ไปหน้าเข้าสู่ระบบ Admin
  </a>
</div>
