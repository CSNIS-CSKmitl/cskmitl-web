<script lang="ts">
  import { onMount, onDestroy } from 'svelte';
  import { Editor } from '@tiptap/core';
  import StarterKit from '@tiptap/starter-kit';
  import Link from '@tiptap/extension-link';
  import Image from '@tiptap/extension-image';
  import {
    Bold,
    Italic,
    Heading2,
    Heading3,
    List,
    ListOrdered,
    Quote,
    Link2,
    ImagePlus,
    Undo,
    Redo
  } from '@lucide/svelte';

  let {
    value = $bindable(''),
    placeholder = 'พิมพ์เนื้อหาที่นี่...'
  }: { value: string; placeholder?: string } = $props();

  let element: HTMLElement | undefined = $state();
  let editor: Editor | undefined = $state();
  let tick = $state(0);

  onMount(() => {
    if (!element) return;
    editor = new Editor({
      element,
      extensions: [
        StarterKit,
        Link.configure({ openOnClick: false }),
        Image
      ],
      content: value || '',
      editorProps: {
        attributes: {
          class: 'prose-cs min-h-[220px] px-4 py-3 focus:outline-none',
          'data-placeholder': placeholder
        }
      },
      onTransaction: () => {
        tick += 1;
      },
      onUpdate: ({ editor: ed }) => {
        value = ed.getHTML();
      }
    });
  });

  onDestroy(() => {
    editor?.destroy();
  });

  $effect(() => {
    if (editor && value !== editor.getHTML()) {
      editor.commands.setContent(value || '', { emitUpdate: false });
    }
  });

  function addLink() {
    if (!editor) return;
    const prev = editor.getAttributes('link').href || '';
    const url = window.prompt('ใส่ URL ลิงก์:', prev);
    if (url === null) return;
    if (url === '') {
      editor.chain().focus().extendMarkRange('link').unsetLink().run();
      return;
    }
    editor.chain().focus().extendMarkRange('link').setLink({ href: url, target: '_blank' }).run();
  }

  function addImage() {
    if (!editor) return;
    const url = window.prompt('ใส่ URL รูปภาพ:');
    if (url) {
      editor.chain().focus().setImage({ src: url }).run();
    }
  }
</script>

<div class="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--bg)]">
  {#if editor}
    {@const _ = tick}
    <div class="flex flex-wrap items-center gap-1 border-b border-[var(--border)] bg-[var(--surface)] p-2">
      <button
        type="button"
        onclick={() => editor?.chain().focus().toggleBold().run()}
        class="rounded-md p-1.5 text-xs transition-colors {editor.isActive('bold')
          ? 'bg-[var(--accent-soft)] text-[var(--accent-ink)]'
          : 'text-[var(--text-secondary)] hover:bg-[var(--raised)]'}"
        title="ตัวหนา"
      >
        <Bold size={15} />
      </button>
      <button
        type="button"
        onclick={() => editor?.chain().focus().toggleItalic().run()}
        class="rounded-md p-1.5 text-xs transition-colors {editor.isActive('italic')
          ? 'bg-[var(--accent-soft)] text-[var(--accent-ink)]'
          : 'text-[var(--text-secondary)] hover:bg-[var(--raised)]'}"
        title="ตัวเอียง"
      >
        <Italic size={15} />
      </button>
      <span class="mx-1 h-4 w-px bg-[var(--border)]"></span>
      <button
        type="button"
        onclick={() => editor?.chain().focus().toggleHeading({ level: 2 }).run()}
        class="rounded-md p-1.5 text-xs transition-colors {editor.isActive('heading', { level: 2 })
          ? 'bg-[var(--accent-soft)] text-[var(--accent-ink)]'
          : 'text-[var(--text-secondary)] hover:bg-[var(--raised)]'}"
        title="หัวข้อใหญ่"
      >
        <Heading2 size={15} />
      </button>
      <button
        type="button"
        onclick={() => editor?.chain().focus().toggleHeading({ level: 3 }).run()}
        class="rounded-md p-1.5 text-xs transition-colors {editor.isActive('heading', { level: 3 })
          ? 'bg-[var(--accent-soft)] text-[var(--accent-ink)]'
          : 'text-[var(--text-secondary)] hover:bg-[var(--raised)]'}"
        title="หัวข้อย่อย"
      >
        <Heading3 size={15} />
      </button>
      <span class="mx-1 h-4 w-px bg-[var(--border)]"></span>
      <button
        type="button"
        onclick={() => editor?.chain().focus().toggleBulletList().run()}
        class="rounded-md p-1.5 text-xs transition-colors {editor.isActive('bulletList')
          ? 'bg-[var(--accent-soft)] text-[var(--accent-ink)]'
          : 'text-[var(--text-secondary)] hover:bg-[var(--raised)]'}"
        title="รายการแบบจุด"
      >
        <List size={15} />
      </button>
      <button
        type="button"
        onclick={() => editor?.chain().focus().toggleOrderedList().run()}
        class="rounded-md p-1.5 text-xs transition-colors {editor.isActive('orderedList')
          ? 'bg-[var(--accent-soft)] text-[var(--accent-ink)]'
          : 'text-[var(--text-secondary)] hover:bg-[var(--raised)]'}"
        title="รายการแบบตัวเลข"
      >
        <ListOrdered size={15} />
      </button>
      <button
        type="button"
        onclick={() => editor?.chain().focus().toggleBlockquote().run()}
        class="rounded-md p-1.5 text-xs transition-colors {editor.isActive('blockquote')
          ? 'bg-[var(--accent-soft)] text-[var(--accent-ink)]'
          : 'text-[var(--text-secondary)] hover:bg-[var(--raised)]'}"
        title="อ้างอิง"
      >
        <Quote size={15} />
      </button>
      <span class="mx-1 h-4 w-px bg-[var(--border)]"></span>
      <button
        type="button"
        onclick={addLink}
        class="rounded-md p-1.5 text-xs transition-colors {editor.isActive('link')
          ? 'bg-[var(--accent-soft)] text-[var(--accent-ink)]'
          : 'text-[var(--text-secondary)] hover:bg-[var(--raised)]'}"
        title="แทรกลิงก์"
      >
        <Link2 size={15} />
      </button>
      <button
        type="button"
        onclick={addImage}
        class="rounded-md p-1.5 text-xs text-[var(--text-secondary)] transition-colors hover:bg-[var(--raised)]"
        title="แทรกรูปภาพ (URL)"
      >
        <ImagePlus size={15} />
      </button>
      <span class="mx-1 h-4 w-px bg-[var(--border)]"></span>
      <button
        type="button"
        onclick={() => editor?.chain().focus().undo().run()}
        class="rounded-md p-1.5 text-xs text-[var(--text-secondary)] transition-colors hover:bg-[var(--raised)]"
        title="ย้อนกลับ"
      >
        <Undo size={15} />
      </button>
      <button
        type="button"
        onclick={() => editor?.chain().focus().redo().run()}
        class="rounded-md p-1.5 text-xs text-[var(--text-secondary)] transition-colors hover:bg-[var(--raised)]"
        title="ทำซ้ำ"
      >
        <Redo size={15} />
      </button>
    </div>
  {/if}
  <div bind:this={element}></div>
</div>
