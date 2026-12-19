<script lang="ts">
  import { extractErrorMessage } from '#lib/error';

  let {
    onSuccess,
    onNotify
  }: {
    onSuccess: () => void | Promise<void>;
    onNotify: (type: 'success' | 'error', text: string) => void;
  } = $props();

  let email = $state('');
  let password = $state('');
  let loginLoading = $state(false);

  async function login() {
    loginLoading = true;
    try {
      const response = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await response.json().catch(() => ({}));
      if (response.ok && data.ok) {
        onNotify('success', 'เข้าสู่ระบบสำเร็จ');
        email = '';
        password = '';
        await onSuccess();
      } else {
        onNotify('error', extractErrorMessage(data, 'อีเมลหรือรหัสผ่านไม่ถูกต้อง'));
      }
    } catch (err) {
      console.error('[AdminLoginCard] login failed:', err);
      onNotify('error', 'ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้');
    } finally {
      loginLoading = false;
    }
  }
</script>

<div class="mx-auto mt-10 max-w-sm">
  <div class="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-7 shadow-sm">
    <div class="mb-6">
      <h1 class="text-xl font-bold tracking-tight text-[var(--text)]">เข้าสู่ระบบ Admin</h1>
      <p class="mt-1 text-xs text-[var(--text-muted)]">
        จัดการข้อมูลเว็บไซต์ บริการ Services และกลุ่ม Passion Groups
      </p>
    </div>

    <a
      href="/auth/oidc"
      class="flex w-full items-center justify-center gap-2 rounded-lg bg-[var(--accent)] py-2.5 text-sm font-semibold text-white shadow-sm transition hover:opacity-90"
    >
      <span>Login with Google</span>
    </a>

    <div class="my-5 flex items-center gap-3">
      <div class="h-px flex-1 bg-[var(--border)]"></div>
      <span class="text-xs font-medium text-[var(--text-muted)]">หรือเข้าสู่ระบบด้วยรหัสผ่าน</span>
      <div class="h-px flex-1 bg-[var(--border)]"></div>
    </div>

    <form
      onsubmit={(e) => {
        e.preventDefault();
        login();
      }}
      class="space-y-4"
    >
      <div>
        <label for="admin-email" class="block text-xs font-medium text-[var(--text-secondary)]">
          อีเมล
        </label>
        <input
          id="admin-email"
          bind:value={email}
          type="email"
          placeholder="Admin email"
          required
          class="mt-1.5 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--text)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none focus:ring-1 focus:ring-[var(--accent)]"
        />
      </div>

      <div>
        <label for="admin-password" class="block text-xs font-medium text-[var(--text-secondary)]">
          รหัสผ่าน
        </label>
        <input
          id="admin-password"
          bind:value={password}
          type="password"
          placeholder="Password"
          required
          class="mt-1.5 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--text)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none focus:ring-1 focus:ring-[var(--accent)]"
        />
      </div>

      <button
        type="submit"
        disabled={loginLoading}
        class="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] py-2.5 text-sm font-semibold text-[var(--text-secondary)] transition hover:bg-[var(--raised)] disabled:opacity-50"
      >
        {loginLoading ? 'กำลังเข้าสู่ระบบ...' : 'เข้าสู่ระบบด้วยรหัสผ่าน'}
      </button>
    </form>
  </div>
</div>
