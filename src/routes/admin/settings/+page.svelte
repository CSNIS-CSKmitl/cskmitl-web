<script lang="ts">
  import { onMount } from 'svelte';
  import AdminNav from '$lib/components/AdminNav.svelte';
  import AdminAuthGate from '$lib/components/AdminAuthGate.svelte';
  import RichTextEditor from '$lib/components/RichTextEditor.svelte';
  import Skeleton from '$lib/components/Skeleton.svelte';
  import type { SiteSettings } from '$lib/types';
  import { Loader2, Save, CheckCircle2 } from '@lucide/svelte';

  let loading = $state(true);
  let authorized = $state(false);
  let saving = $state(false);
  let saved = $state(false);
  let errorMsg = $state('');

  let form = $state<SiteSettings>({
    site_name: '',
    site_subtitle: '',
    hero_badge: '',
    about_title: '',
    about_description: '',
    about_vision: '',
    about_mission: '',
    contact_address: '',
    contact_phone: '',
    contact_email: '',
    contact_map_url: '',
    contact_hours: '',
    facebook_url: '',
    youtube_url: '',
    instagram_url: '',
    github_url: '',
    calendar_embed_url: '',
    footer_note: ''
  });

  onMount(async () => {
    const authRes = await fetch('/api/auth');
    if (authRes.ok) {
      authorized = true;
      const res = await fetch('/api/settings');
      if (res.ok) {
        const data = await res.json();
        if (data) form = { ...form, ...data };
      }
    }
    loading = false;
  });

  async function saveSettings(e: SubmitEvent) {
    e.preventDefault();
    saving = true;
    saved = false;
    errorMsg = '';

    const res = await fetch('/api/settings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form)
    });

    saving = false;
    if (res.ok) {
      const updated = await res.json();
      form = { ...form, ...updated };
      saved = true;
    } else {
      errorMsg = 'บันทึกการตั้งค่าไม่สำเร็จ';
    }
  }
</script>

<svelte:head>
  <title>ตั้งค่าเว็บไซต์ — CS KMITL Admin</title>
</svelte:head>

<div class="min-h-screen bg-[var(--bg)] text-[var(--text)]">
  <AdminNav loggedIn={authorized} />

  <main class="mx-auto max-w-4xl px-4 py-8 sm:px-6">
    {#if loading}
      <Skeleton count={6} variant="form" />
    {:else if !authorized}
      <AdminAuthGate message="กรุณาเข้าสู่ระบบ Admin ก่อนตั้งค่าเว็บไซต์" />
    {:else}
      <div class="mb-6">
        <h1 class="text-xl font-semibold text-[var(--text)]">ตั้งค่าเว็บไซต์และข้อมูลภาควิชา</h1>
        <p class="text-xs text-[var(--text-muted)]">
          ข้อมูลทั้งหมดจะถูกดึงไปแสดงบน Navbar, Footer, หน้าเกี่ยวกับภาค และหน้าติดต่อเรา
        </p>
      </div>

      <form onsubmit={saveSettings} class="space-y-6 text-xs">
        <!-- General -->
        <section class="space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
          <h2 class="text-sm font-semibold text-[var(--text)]">ข้อมูลทั่วไป & แบรนด์</h2>
          <div class="grid gap-4 sm:grid-cols-2">
            <div>
              <label class="mb-1 block font-medium">ชื่อเว็บไซต์ / ภาควิชา</label>
              <input
                type="text"
                bind:value={form.site_name}
                class="h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3"
              />
            </div>
            <div>
              <label class="mb-1 block font-medium">คำอธิบายใต้โลโก้</label>
              <input
                type="text"
                bind:value={form.site_subtitle}
                class="h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3"
              />
            </div>
            <div>
              <label class="mb-1 block font-medium">Badge บน Hero Slider</label>
              <input
                type="text"
                bind:value={form.hero_badge}
                class="h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3"
              />
            </div>
            <div>
              <label class="mb-1 block font-medium">ข้อความท้ายเว็บ (Footer)</label>
              <input
                type="text"
                bind:value={form.footer_note}
                class="h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3"
              />
            </div>
          </div>
        </section>

        <!-- About -->
        <section class="space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
          <h2 class="text-sm font-semibold text-[var(--text)]">เกี่ยวกับภาควิชา</h2>
          <div>
            <label class="mb-1 block font-medium">หัวข้อหน้าเกี่ยวกับภาค</label>
            <input
              type="text"
              bind:value={form.about_title}
              class="h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3"
            />
          </div>
          <div>
            <label class="mb-1 block font-medium">รายละเอียดภาควิชา (WYSIWYG)</label>
            <RichTextEditor bind:value={form.about_description} />
          </div>
          <div class="grid gap-4 sm:grid-cols-2">
            <div>
              <label class="mb-1 block font-medium">วิสัยทัศน์</label>
              <textarea
                bind:value={form.about_vision}
                rows="3"
                class="w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] p-3"
              ></textarea>
            </div>
            <div>
              <label class="mb-1 block font-medium">พันธกิจ</label>
              <textarea
                bind:value={form.about_mission}
                rows="3"
                class="w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] p-3"
              ></textarea>
            </div>
          </div>
        </section>

        <!-- Contact & Social -->
        <section class="space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
          <h2 class="text-sm font-semibold text-[var(--text)]">ข้อมูลติดต่อ & Social Media</h2>
          <div class="grid gap-4 sm:grid-cols-2">
            <div class="sm:col-span-2">
              <label class="mb-1 block font-medium">ที่อยู่ภาควิชา</label>
              <textarea
                bind:value={form.contact_address}
                rows="2"
                class="w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] p-3"
              ></textarea>
            </div>
            <div>
              <label class="mb-1 block font-medium">โทรศัพท์</label>
              <input
                type="text"
                bind:value={form.contact_phone}
                class="h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3"
              />
            </div>
            <div>
              <label class="mb-1 block font-medium">อีเมลติดต่อ</label>
              <input
                type="email"
                bind:value={form.contact_email}
                class="h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3"
              />
            </div>
            <div>
              <label class="mb-1 block font-medium">เวลาทำการ</label>
              <input
                type="text"
                bind:value={form.contact_hours}
                class="h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3"
              />
            </div>
            <div>
              <label class="mb-1 block font-medium">ลิงก์ Google Maps</label>
              <input
                type="url"
                bind:value={form.contact_map_url}
                class="h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3"
              />
            </div>
            <div>
              <label class="mb-1 block font-medium">Facebook URL</label>
              <input
                type="url"
                bind:value={form.facebook_url}
                class="h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3"
              />
            </div>
            <div>
              <label class="mb-1 block font-medium">YouTube URL</label>
              <input
                type="url"
                bind:value={form.youtube_url}
                class="h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3"
              />
            </div>
            <div>
              <label class="mb-1 block font-medium">Instagram URL</label>
              <input
                type="url"
                bind:value={form.instagram_url}
                class="h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3"
              />
            </div>
            <div>
              <label class="mb-1 block font-medium">GitHub URL</label>
              <input
                type="url"
                bind:value={form.github_url}
                class="h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3"
              />
            </div>
            <div class="sm:col-span-2">
              <label class="mb-1 block font-medium">ลิงก์ฝัง Google Calendar (Embed URL)</label>
              <input
                type="url"
                bind:value={form.calendar_embed_url}
                placeholder="https://calendar.google.com/calendar/embed?src=..."
                class="h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3"
              />
              <p class="mt-1 text-[11px] text-[var(--text-muted)]">
                นำมาจาก Google Calendar &rarr; Settings &rarr; Integrate calendar &rarr; Embed code (เฉพาะ URL ใน src="...")
              </p>
            </div>
          </div>
        </section>

        <div class="flex items-center justify-between">
          <div>
            {#if saved}
              <span class="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--positive)]">
                <CheckCircle2 size={15} /> บันทึกการตั้งค่าเรียบร้อยแล้ว
              </span>
            {:else if errorMsg}
              <span class="text-xs text-[var(--negative)]">{errorMsg}</span>
            {/if}
          </div>
          <button
            type="submit"
            disabled={saving}
            class="inline-flex items-center gap-2 rounded-lg bg-[var(--accent)] px-5 py-2.5 text-xs font-medium text-white hover:opacity-90 disabled:opacity-60"
          >
            {#if saving}<Loader2 size={14} class="animate-spin" />{:else}<Save size={14} />{/if}
            บันทึกการตั้งค่า
          </button>
        </div>
      </form>
    {/if}
  </main>
</div>
