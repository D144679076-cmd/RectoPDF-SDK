<template>
  <q-layout view="lHh Lpr lFf">

    <!-- ══════════════════════════════════════════════════════════════════════ -->
    <!-- HEADER                                                                 -->
    <!-- ══════════════════════════════════════════════════════════════════════ -->
    <q-header elevated style="box-shadow: none">

      <!-- ── Row 1: Header bar ────────────────────────────────────────────── -->
      <div class="header-bar">
        <!-- Logo -->
        <div class="header-logo">
          <q-icon name="picture_as_pdf" color="red" size="28px" />
          <span class="header-logo-text">PDF Editor</span>
        </div>

        <!-- File name -->
        <div class="header-filename" v-if="store.doc">
          {{ store.filename }}
          <q-icon v-if="store.dirty" name="circle" size="6px" color="red-5" class="q-ml-xs" />
        </div>
        <div class="header-filename" v-else style="color: var(--text-muted)">
          No document open
        </div>

        <!-- Right actions -->
        <div class="header-actions">
          <q-btn
            flat no-caps dense
            label="Open"
            icon="folder_open"
            size="sm"
            color="grey-7"
            style="font-size:12px"
            @click="triggerOpen"
          />
          <q-btn
            flat no-caps dense
            label="New"
            icon="note_add"
            size="sm"
            color="grey-7"
            style="font-size:12px"
            @click="handleNewPdf()"
          />
          <q-btn
            flat no-caps dense
            label="Properties"
            icon="info_outline"
            size="sm"
            color="grey-7"
            style="font-size:12px"
            :disable="!store.doc"
            @click="openMetadata"
          />
          <q-btn
            unelevated no-caps
            label="Download PDF"
            icon="download"
            color="red"
            size="sm"
            style="font-size:12px; padding: 6px 16px"
            :disable="!store.doc"
            data-testid="save-button"
            @click="handleSave"
          />
          <q-btn flat dense round icon="search" size="sm"
            :color="showSearch ? 'red' : 'grey-7'"
            :disable="!store.doc"
            aria-label="Search document (Ctrl+F)"
            @click="toggleSearch" />
          <input ref="fileInput" type="file" accept=".pdf"
            style="display:none" @change="onFileChange" />
          <input ref="imageInput" type="file" accept="image/*"
            style="display:none" @change="onImageFileChange" />
          <LicenseStatusBadge />
        </div>
      </div>

      <!-- ── Row 2: Mode bar ───────────────────────────────────────────────── -->
      <div class="mode-bar">
        <button
          class="mode-btn"
          :class="{ active: activeMode === 'view' }"
          @click="activeMode = 'view'"
        >
          <q-icon name="visibility" />
          View / Annotate
        </button>
        <button
          class="mode-btn"
          :class="{ active: activeMode === 'edit' }"
          @click="activeMode = 'edit'"
        >
          <q-icon name="edit" />
          Edit
        </button>
      </div>

      <!-- ── Row 2b: Tab bar (shown when multiple tabs open) ──────────────── -->
      <TabBar
        v-if="tabManager.tabs.value.length > 1"
        @open-new="triggerOpen"
      />

      <!-- ── Row 3: Toolbar ────────────────────────────────────────────────── -->
      <div class="toolbar-bar" role="toolbar" aria-label="Document tools">

        <!-- Hand tool (both modes) -->
        <button class="tool-btn"
          :class="{ active: store.tool === 'pan' }"
          :disabled="!store.doc"
          @click="store.setTool('pan'); activeSubmenu = null">
          <q-icon name="pan_tool" />
          Hand
        </button>

        <div class="tool-separator" />

        <!-- ── VIEW / ANNOTATE mode ───────────────────────────────── -->
        <template v-if="activeMode === 'view'">

          <button class="tool-btn"
            :class="{ active: activeSubmenu === 'text' || store.tool === 'text' || store.tool === 'edit-text' }"
            :disabled="!store.doc"
            @click="toggleSubmenu('text')">
            <q-icon name="text_fields" />
            Add Text
          </button>

          <button class="tool-btn"
            :class="{ active: store.tool === 'image' }"
            :disabled="!store.doc"
            @click="triggerImageInsert">
            <q-icon name="image" />
            Add Image
          </button>

          <div class="tool-separator" />

          <button class="tool-btn"
            :class="{ active: store.tool === 'draw' }"
            :disabled="!store.doc"
            @click="store.setTool('draw'); activeSubmenu = null">
            <q-icon name="draw" />
            Draw
          </button>

          <button class="tool-btn"
            :class="{ active: activeSubmenu === 'shape' }"
            :disabled="!store.doc"
            @click="toggleSubmenu('shape')">
            <q-icon name="category" />
            Shape
          </button>

        </template>

        <!-- ── EDIT mode ──────────────────────────────────────────── -->
        <template v-else>

          <button class="tool-btn"
            :class="{ active: activeSubmenu === 'annotate' || annotateToolNames.includes(store.tool) }"
            :disabled="!store.doc"
            @click="toggleSubmenu('annotate')">
            <q-icon name="comment" />
            Annotate
          </button>

          <button class="tool-btn"
            :class="{ active: activeSubmenu === 'style' }"
            :disabled="!store.doc"
            @click="toggleSubmenu('style')">
            <q-icon name="palette" />
            Style
          </button>

          <div class="tool-separator" />

          <button class="tool-btn"
            :class="{ active: activeSubmenu === 'shape' }"
            :disabled="!store.doc"
            @click="toggleSubmenu('shape')">
            <q-icon name="category" />
            Shape
          </button>

          <div class="tool-separator" />

          <button class="tool-btn"
            :class="{ active: activeSubmenu === 'insert' }"
            :disabled="!store.doc"
            @click="toggleSubmenu('insert')">
            <q-icon name="add_circle_outline" />
            Insert
          </button>

          <div class="tool-separator" />

          <button class="tool-btn"
            :class="{ active: activeSubmenu === 'text' || store.tool === 'text' || store.tool === 'edit-text' }"
            :disabled="!store.doc"
            @click="toggleSubmenu('text')">
            <q-icon name="text_fields" />
            Add Text
          </button>

          <div class="tool-separator" />

          <button class="tool-btn"
            :class="{ active: store.tool === 'redact' }"
            :disabled="!store.doc"
            @click="store.setTool('redact'); activeSubmenu = null">
            <q-icon name="highlight_off" />
            Redact
          </button>
          <button class="tool-btn"
            :disabled="!store.doc"
            @click="handleApplyRedactions()">
            <q-icon name="check_circle_outline" />
            Apply
          </button>

          <div class="tool-separator" />

          <button class="tool-btn"
            :disabled="!store.doc"
            @click="handleAddPage()">
            <q-icon name="note_add" />
            Add Page
          </button>
          <button class="tool-btn"
            :disabled="!store.doc || store.pageCount <= 1"
            @click="handleDeletePage()">
            <q-icon name="delete_outline" />
            Delete
          </button>

        </template>

        <q-space />

        <!-- Right: Undo / Redo -->
        <button class="tool-btn-icon" :disabled="!store.canUndo" @click="store.undo()" aria-label="Undo">
          <q-icon name="undo" />
          <q-tooltip>Undo (Ctrl+Z)</q-tooltip>
        </button>
        <button class="tool-btn-icon" :disabled="!store.canRedo" @click="store.redo()" aria-label="Redo">
          <q-icon name="redo" />
          <q-tooltip>Redo (Ctrl+Y)</q-tooltip>
        </button>

        <div class="tool-separator" />

        <!-- Zoom controls -->
        <button class="tool-btn-icon"
          :disabled="!store.doc || store.scale <= 0.25"
          aria-label="Zoom out"
          @click="store.zoomOut()">
          <q-icon name="remove" />
          <q-tooltip>Zoom out (Ctrl+-)</q-tooltip>
        </button>
        <span class="zoom-label" @click="resetZoom" style="cursor:pointer" title="Reset zoom (Ctrl+0)"
          role="button" aria-label="Reset zoom">
          {{ Math.round(store.scale * 100) }}%
        </span>
        <button class="tool-btn-icon"
          :disabled="!store.doc || store.scale >= 3.0"
          aria-label="Zoom in"
          @click="store.zoomIn()">
          <q-icon name="add" />
          <q-tooltip>Zoom in (Ctrl+=)</q-tooltip>
        </button>
        <button class="tool-btn-icon" :disabled="!store.doc" @click="fitWidth()" aria-label="Fit width">
          <q-icon name="swap_horiz" />
          <q-tooltip>Fit width</q-tooltip>
        </button>
        <button class="tool-btn-icon" :disabled="!store.doc" @click="fitPage()" aria-label="Fit page">
          <q-icon name="crop_free" />
          <q-tooltip>Fit page</q-tooltip>
        </button>

      </div><!-- /toolbar-bar -->

      <!-- ── Row 4: Static sub-toolbar (opens below toolbar, pushes content) ─ -->
      <div v-if="activeSubmenu" class="subtoolbar-bar">

        <!-- text submenu -->
        <template v-if="activeSubmenu === 'text'">
          <span class="subtoolbar-label">Text</span>
          <div class="tool-separator" />
          <button class="tool-btn"
            :class="{ active: store.tool === 'text' }"
            :disabled="!store.doc"
            @click="store.setTool('text')">
            <q-icon name="add_box" />
            Add Paragraph
          </button>
          <div class="tool-separator" />
          <button class="tool-btn"
            :class="{ active: store.tool === 'edit-text' }"
            :disabled="!store.doc"
            :data-testid="store.tool === 'edit-text' ? 'text-edit-active' : undefined"
            @click="store.setTool(store.tool === 'edit-text' ? 'select' : 'edit-text')">
            <q-icon :name="store.tool === 'edit-text' ? 'edit_off' : 'edit'" />
            {{ store.tool === 'edit-text' ? 'Stop Editing' : 'Edit Text' }}
          </button>
        </template>

        <!-- shape submenu -->
        <template v-else-if="activeSubmenu === 'shape'">
          <span class="subtoolbar-label">Shape</span>
          <div class="tool-separator" />
          <button v-for="sh in shapeTools" :key="sh.label"
            class="tool-btn"
            :class="{ active: store.tool === sh.tool }"
            :disabled="!store.doc"
            @click="store.setTool(sh.tool as any)">
            <q-icon :name="sh.icon" />
            {{ sh.label }}
          </button>
        </template>

        <!-- annotate submenu -->
        <template v-else-if="activeSubmenu === 'annotate'">
          <span class="subtoolbar-label">Annotate</span>
          <div class="tool-separator" />
          <button v-for="t in annotateTools" :key="t.label"
            class="tool-btn"
            :class="{ active: store.tool === t.tool }"
            :disabled="!store.doc"
            :data-testid="t.tool === 'highlight' ? 'tool-highlight' : undefined"
            @click="store.setTool(t.tool as any)">
            <q-icon :name="t.icon" />
            {{ t.label }}
          </button>
        </template>

        <!-- style submenu -->
        <template v-else-if="activeSubmenu === 'style'">
          <span class="subtoolbar-label">Style</span>
          <div class="tool-separator" />
          <div style="display:flex; align-items:center; gap:6px; padding:0 4px">
            <span style="font-size:11px; color:var(--text-muted)">Color</span>
            <input type="color"
              :value="store.annotColor"
              style="width:26px; height:26px; border:1px solid var(--border-color); padding:2px; cursor:pointer; border-radius:5px; background:transparent"
              @input="(e) => store.annotColor = (e.target as HTMLInputElement).value"
            />
            <div style="display:flex; gap:3px; flex-wrap:nowrap">
              <div v-for="c in annotSwatches" :key="c"
                style="width:18px; height:18px; border-radius:50%; cursor:pointer; border:2px solid transparent; transition:border-color 0.1s; flex-shrink:0"
                :style="{ background: c, borderColor: store.annotColor === c ? '#374151' : 'transparent' }"
                @click="store.annotColor = c"
              />
            </div>
          </div>
          <div class="tool-separator" />
          <div style="display:flex; align-items:center; gap:6px; padding:0 4px">
            <span style="font-size:11px; color:var(--text-muted)">Opacity</span>
            <q-slider v-model="store.annotOpacity"
              :min="0.1" :max="1.0" :step="0.05"
              style="width:80px" color="red" dense
            />
            <span style="font-size:11px; color:var(--text-primary); min-width:28px">
              {{ Math.round(store.annotOpacity * 100) }}%
            </span>
          </div>
        </template>

        <!-- insert submenu -->
        <template v-else-if="activeSubmenu === 'insert'">
          <span class="subtoolbar-label">Insert</span>
          <div class="tool-separator" />
          <button class="tool-btn"
            :class="{ active: store.tool === 'image' }"
            :disabled="!store.doc"
            @click="triggerImageInsert">
            <q-icon name="image" />Image
          </button>
          <button class="tool-btn" disabled><q-icon name="approval" />Stamp</button>
          <button class="tool-btn" disabled><q-icon name="draw" />Signature</button>
          <button class="tool-btn" disabled><q-icon name="attach_file" />Attach File</button>
          <div class="tool-separator" />
          <span class="subtoolbar-label">Rotate</span>
          <button class="tool-btn"
            :disabled="!store.doc"
            @click="handleRotatePage(90)">
            <q-icon name="rotate_right" />CW 90°
          </button>
          <button class="tool-btn"
            :disabled="!store.doc"
            @click="handleRotatePage(270)">
            <q-icon name="rotate_left" />CCW 90°
          </button>
          <button class="tool-btn"
            :disabled="!store.doc"
            @click="handleRotatePage(180)">
            <q-icon name="flip_camera_android" />180°
          </button>
        </template>

        <q-space />
        <!-- Close sub-toolbar -->
        <button class="tool-btn-icon" @click="activeSubmenu = null">
          <q-icon name="close" />
          <q-tooltip>Close</q-tooltip>
        </button>
      </div>

      <!-- ── Row 5: Search bar (conditional) ──────────────────────────────── -->
      <SearchBar v-if="showSearch" @close="showSearch = false" />

    </q-header>

    <!-- ══════════════════════════════════════════════════════════════════════ -->
    <!-- LEFT SIDEBAR                                                          -->
    <!-- ══════════════════════════════════════════════════════════════════════ -->
    <q-drawer
      v-model="sidebarOpen"
      side="left"
      :width="268"
      :breakpoint="700"
      class="row no-wrap"
      style="background: transparent; box-shadow: none; border-right: 1px solid var(--border-color)"
    >
      <div class="sidebar-icon-strip">
        <q-btn flat round dense icon="view_list" size="sm"
          :color="activePanel === 'pages' && sidebarOpen ? 'red' : 'grey-6'"
          data-testid="toggle-thumbnails"
          @click="togglePanel('pages')">
          <q-tooltip anchor="center right" self="center left">Pages</q-tooltip>
        </q-btn>
        <q-btn flat round dense icon="menu_book" size="sm"
          :color="activePanel === 'outline' && sidebarOpen ? 'red' : 'grey-6'"
          @click="togglePanel('outline')">
          <q-tooltip anchor="center right" self="center left">Outline</q-tooltip>
        </q-btn>
        <q-btn flat round dense icon="history" size="sm"
          :color="activePanel === 'history' && sidebarOpen ? 'red' : 'grey-6'"
          @click="togglePanel('history')">
          <q-tooltip anchor="center right" self="center left">Version History</q-tooltip>
        </q-btn>
        <q-btn flat round dense icon="timeline" size="sm"
          :color="activePanel === 'actions' && sidebarOpen ? 'red' : 'grey-6'"
          @click="togglePanel('actions')">
          <q-tooltip anchor="center right" self="center left">Action History</q-tooltip>
        </q-btn>
      </div>

      <div class="sidebar-panel col">
        <template v-if="activePanel === 'pages'">
          <div style="padding: 8px 12px 4px; font-size: 11px; font-weight: 700; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.5px">
            Pages
          </div>
          <PagePanel class="col" />
        </template>
        <template v-else-if="activePanel === 'outline'">
          <div style="padding: 8px 12px 4px; font-size: 11px; font-weight: 700; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.5px">
            Outline
          </div>
          <OutlinePanel />
        </template>
        <template v-else-if="activePanel === 'history'">
          <div style="padding: 8px 12px 4px; font-size: 11px; font-weight: 700; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.5px">
            Version History
          </div>
          <VersionHistoryPanel class="col" />
        </template>
        <template v-else-if="activePanel === 'actions'">
          <div style="padding: 8px 12px 4px; font-size: 11px; font-weight: 700; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.5px">
            Action History
          </div>
          <HistoryMapPanel class="col" />
        </template>
      </div>
    </q-drawer>

    <!-- ══════════════════════════════════════════════════════════════════════ -->
    <!-- MAIN CONTENT                                                          -->
    <!-- ══════════════════════════════════════════════════════════════════════ -->
    <q-page-container>
      <router-view />
    </q-page-container>

    <!-- ══════════════════════════════════════════════════════════════════════ -->
    <!-- TEXT STYLES FLOATING PANEL (shown when edit-text tool active)        -->
    <!-- ══════════════════════════════════════════════════════════════════════ -->
    <teleport to="body">
      <div v-if="store.tool === 'edit-text'" class="text-style-panel">
        <!-- Font + size row -->
        <div class="text-style-section">
          <div class="text-style-title">Text Styles</div>
          <div style="display:flex; gap:6px; margin-bottom:10px">
            <select
              v-model="fontFamilyModel"
              style="flex:1; font-size:12px; padding:4px 6px; border:1px solid var(--border-color); border-radius:5px; background:#fff; color:var(--text-primary); cursor:pointer"
            >
              <option v-for="f in fontFamilyOptions" :key="f" :value="f">{{ f }}</option>
            </select>
            <select
              v-model.number="fontSizeModel"
              style="width:60px; font-size:12px; padding:4px 6px; border:1px solid var(--border-color); border-radius:5px; background:#fff; color:var(--text-primary); cursor:pointer"
            >
              <option v-for="s in fontSizeOptions" :key="s" :value="s">{{ s }}</option>
            </select>
          </div>

          <!-- B / I / U / S -->
          <div style="display:flex; gap:4px; margin-bottom:8px">
            <button class="ts-fmt-btn" :class="{ active: boldActive }"
              @click="toggleBold">B</button>
            <button class="ts-fmt-btn" :class="{ active: italicActive }"
              style="font-style:italic"
              @click="toggleItalic">I</button>
            <button class="ts-fmt-btn" style="text-decoration:underline"
              :class="{ active: underlineActive }"
              @click="toggleUnderline">U</button>
            <button class="ts-fmt-btn" style="text-decoration:line-through"
              :class="{ active: strikeActive }"
              @click="toggleStrike">A</button>
          </div>

          <!-- Alignment -->
          <div style="display:flex; gap:4px">
            <button class="ts-align-btn" :class="{ active: alignIdx === 0 }"
              @click="setAlign(0)">
              <q-icon name="format_align_left" />
            </button>
            <button class="ts-align-btn" :class="{ active: alignIdx === 1 }"
              @click="setAlign(1)">
              <q-icon name="format_align_center" />
            </button>
            <button class="ts-align-btn" :class="{ active: alignIdx === 2 }"
              @click="setAlign(2)">
              <q-icon name="format_align_right" />
            </button>
            <button class="ts-align-btn" disabled>
              <q-icon name="link" />
            </button>
          </div>
        </div>

        <!-- Color -->
        <div class="text-style-section">
          <div class="text-style-title">Current Color</div>
          <div style="display:flex; align-items:center; gap:8px">
            <input type="color"
              :value="currentColorHex"
              style="width:28px; height:28px; border:2px solid var(--border-color); padding:0; cursor:pointer; border-radius:50%; background:transparent"
              @input="(e) => applyColorHex((e.target as HTMLInputElement).value)"
            />
            <button class="ts-fmt-btn" style="font-size:16px" @click="copyColor">
              <q-icon name="content_copy" size="14px" />
              <q-tooltip>Copy hex color</q-tooltip>
            </button>
          </div>
          <div style="margin-top:10px">
            <div class="text-style-title" style="margin-bottom:6px">Custom Colors</div>
            <div style="display:flex; gap:4px; flex-wrap:wrap">
              <div v-for="c in textColorSwatches" :key="c"
                class="ts-color-swatch"
                :class="{ active: currentColorHex.toLowerCase() === c.toLowerCase() }"
                :style="{ background: c }"
                @click="applyColorHex(c)"
              />
              <button class="ts-fmt-btn" style="font-size:18px; border-color:var(--border-color)"
                @click="addCustomColor">
                <q-icon name="add" size="16px" />
                <q-tooltip>Add current color to palette</q-tooltip>
              </button>
            </div>
          </div>
        </div>

        <!-- Undo / Redo -->
        <div class="text-style-section" style="display:flex; gap:8px; padding: 10px 14px">
          <button class="ts-fmt-btn" :disabled="!store.canUndo" @click="store.undo()">
            <q-icon name="undo" size="16px" />
          </button>
          <button class="ts-fmt-btn" :disabled="!store.canRedo" @click="store.redo()">
            <q-icon name="redo" size="16px" />
          </button>
        </div>
      </div>
    </teleport>

    <!-- ══════════════════════════════════════════════════════════════════════ -->
    <!-- STATUS BAR                                                            -->
    <!-- ══════════════════════════════════════════════════════════════════════ -->
    <q-footer
      style="background: var(--status-bar-bg); border-top: 1px solid var(--status-bar-border)">
      <q-toolbar dense style="min-height: 28px">
        <span class="status-bar-text">
          <template v-if="store.doc">
            Page {{ store.currentPage + 1 }} of {{ store.pageCount }}
            <span style="margin-left:8px; color:var(--text-muted)">{{ store.filename }}</span>
            <q-icon v-if="store.dirty" name="circle" size="6px" color="red-5" class="q-mx-xs" />
          </template>
          <template v-else>No document open — use Open or drag &amp; drop</template>
        </span>
        <q-space />
        <!-- Page navigation -->
        <q-btn flat dense round icon="chevron_left" size="xs" color="grey-7"
          :disable="!store.doc || store.currentPage === 0"
          @click="store.setPage(store.currentPage - 1)" />
        <input
          :value="pageInputVal"
          @change="applyPageInput"
          @keyup.enter="($event.target as HTMLInputElement).blur()"
          style="width:36px; font-size:11px; text-align:center; color:var(--text-primary); background:transparent; border:1px solid var(--border-color); border-radius:3px; padding:1px 2px"
        />
        <span class="status-bar-text q-mx-xs">/ <span data-testid="page-count">{{ store.pageCount }}</span></span>
        <q-btn flat dense round icon="chevron_right" size="xs" color="grey-7"
          :disable="!store.doc || store.currentPage >= store.pageCount - 1"
          @click="store.setPage(store.currentPage + 1)" />
      </q-toolbar>
    </q-footer>

    <!-- Blocking overlay while PDF is loading and first page rendering -->
    <transition name="pdf-loading-fade">
      <div
        v-if="store.loading"
        class="pdf-loading-overlay"
        aria-busy="true"
        aria-label="Loading PDF"
      >
        <div class="pdf-loading-box">
          <q-spinner-dots color="red-6" size="52px" />
          <div class="pdf-loading-text">Loading…</div>
        </div>
      </div>
    </transition>

  </q-layout>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import { useQuasar } from 'quasar'
import { usePdfStore } from 'src/stores/usePdfStore'
import type { TextStyle } from 'src/types/pdf'
import { useFileOps } from 'src/composables/useFileOps'
import PagePanel from 'src/components/PagePanel.vue'
import OutlinePanel from 'src/components/OutlinePanel.vue'
import VersionHistoryPanel from 'src/components/VersionHistoryPanel.vue'
import HistoryMapPanel from 'src/components/HistoryMapPanel.vue'
import SearchBar from 'src/components/SearchBar.vue'
import TabBar from 'src/components/TabBar.vue'
import MetadataDialog from 'src/components/MetadataDialog.vue'
import LicenseStatusBadge from 'src/components/LicenseStatusBadge.vue'
import { useVersionControl } from 'src/composables/useVersionControl'
import { useTabManager } from 'src/composables/useTabManager'

const $q = useQuasar()
const store = usePdfStore()
const fileOps = useFileOps()
const vc = useVersionControl()
const tabManager = useTabManager()

// ── UI state ──────────────────────────────────────────────────────────────────
const sidebarOpen   = ref(true)
const activePanel   = ref<'pages' | 'outline' | 'history' | 'actions'>('pages')
const activeMode    = ref<'view' | 'edit'>('view')
const activeSubmenu = ref<string | null>(null)
const fileInput     = ref<HTMLInputElement | null>(null)
const imageInput    = ref<HTMLInputElement | null>(null)
const showSearch    = ref(false)

function toggleSubmenu(name: string) {
  activeSubmenu.value = activeSubmenu.value === name ? null : name
}

// ── Page input ────────────────────────────────────────────────────────────────
const pageInputVal = computed(() => String(store.currentPage + 1))

function applyPageInput(e: Event) {
  const n = parseInt((e.target as HTMLInputElement).value)
  if (!isNaN(n)) store.setPage(n - 1)
}

// ── Static data ───────────────────────────────────────────────────────────────
const annotateTools = [
  { tool: 'highlight',          icon: 'highlight',         label: 'Highlight' },
  { tool: 'underline',          icon: 'format_underlined', label: 'Underline' },
  { tool: 'strikeout',          icon: 'strikethrough_s',   label: 'Strikeout' },
  { tool: 'squiggly',           icon: 'waves',             label: 'Squiggly' },
  { tool: 'draw',               icon: 'draw',              label: 'Freehand' },
  { tool: 'freehand-highlight', icon: 'brush',             label: 'Freehand Highlight' },
  { tool: 'note',               icon: 'sticky_note_2',     label: 'Add Comment' },
]

const annotateToolNames = annotateTools.map(t => t.tool)

const shapeTools = [
  { label: 'Rectangle', icon: 'rectangle',    tool: 'rect' },
  { label: 'Circle',    icon: 'circle',        tool: 'ellipse' },
  { label: 'Arrow',     icon: 'arrow_forward', tool: 'line-shape' },
  { label: 'Line',      icon: 'remove',        tool: 'line-shape' },
]

const fontSizes = [6, 8, 10, 11, 12, 14, 16, 18, 20, 24, 28, 32, 36, 48, 60, 72, 96]

const annotSwatches = ['#FFD700','#FF6B6B','#90EE90','#87CEEB','#E0AAFF','#FF9F40','#FF80AB','#80CBC4']

const textColorSwatches = ref(['#000000', '#434343', '#666666', '#999999', '#b7b7b7', '#cccccc',
  '#ffffff', '#ff0000', '#ff9900', '#ffff00', '#00ff00', '#00ffff', '#0000ff', '#9900ff'])

// ── File actions ──────────────────────────────────────────────────────────────
function triggerOpen() { fileInput.value?.click() }

function triggerImageInsert() {
  if (!store.doc) return
  imageInput.value?.click()
}

async function handleNewPdf(): Promise<void> {
  vc.clearAll()
  await fileOps.newPdf()
  tabManager.registerCurrentAsTab()
}

async function onFileChange(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (file) {
    vc.clearAll()
    await fileOps.openFile(file)
    tabManager.registerCurrentAsTab()
    ;(e.target as HTMLInputElement).value = ''
  }
}

async function onImageFileChange(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0]
  ;(e.target as HTMLInputElement).value = ''
  if (!file || !store.doc) return

  const isJpeg = file.type === 'image/jpeg' || file.name.toLowerCase().endsWith('.jpg') || file.name.toLowerCase().endsWith('.jpeg')

  try {
    const arrayBuf = await file.arrayBuffer()
    const rawBytes = new Uint8Array(arrayBuf)

    // Decode image to get pixel dimensions
    const bitmap = await createImageBitmap(file)
    const pixelW = bitmap.width
    const pixelH = bitmap.height
    bitmap.close()

    let imageData: Uint8Array
    if (isJpeg) {
      imageData = rawBytes
    } else {
      // Convert to RGB via canvas
      const canvas = document.createElement('canvas')
      canvas.width = pixelW
      canvas.height = pixelH
      const ctx = canvas.getContext('2d')!
      const bmp2 = await createImageBitmap(file)
      ctx.drawImage(bmp2, 0, 0)
      bmp2.close()
      const rgba = ctx.getImageData(0, 0, pixelW, pixelH).data
      // Strip alpha → RGB
      const rgb = new Uint8Array(pixelW * pixelH * 3)
      for (let i = 0, j = 0; i < rgba.length; i += 4, j += 3) {
        rgb[j]     = rgba[i]!
        rgb[j + 1] = rgba[i + 1]!
        rgb[j + 2] = rgba[i + 2]!
      }
      imageData = rgb
    }

    store.pendingImageData = { data: imageData, pixelW, pixelH, isJpeg }
    store.setTool('image')
    $q.notify({ type: 'info', message: 'Click on the page to place the image', timeout: 2500 })
  } catch (err) {
    $q.notify({ type: 'negative', message: 'Failed to load image: ' + String(err) })
  }
}

function handleSave() {
  if (!store.doc) return
  const bytes = store.savePdf()
  const blob = new Blob([bytes as unknown as ArrayBuffer], { type: 'application/pdf' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url; a.download = store.filename; a.click()
  URL.revokeObjectURL(url)
}

// ── Redact actions ────────────────────────────────────────────────────────────
function handleApplyRedactions() {
  $q.dialog({
    title: 'Apply Redactions',
    message: 'Permanently remove all marked areas? This cannot be undone.',
    cancel: true,
  }).onOk(async () => {
    try {
      await store.applyRedactions()
      store.setTool('select')
      $q.notify({ type: 'positive', message: 'Redactions applied', timeout: 1500 })
    } catch (err) {
      $q.notify({ type: 'negative', message: String(err) })
    }
  })
}

// ── Page actions ──────────────────────────────────────────────────────────────
async function handleAddPage() {
  try {
    await store.addBlankPage()
    $q.notify({ type: 'positive', message: 'Blank page added', timeout: 1200 })
  } catch (err) {
    $q.notify({ type: 'negative', message: String(err) })
  }
}

function handleDeletePage() {
  $q.dialog({
    title: 'Delete Page',
    message: `Delete page ${store.currentPage + 1}?`,
    cancel: true,
  }).onOk(async () => {
    try { await store.deletePage() }
    catch (err) { $q.notify({ type: 'negative', message: String(err) }) }
  })
}

// ── Rotation action ───────────────────────────────────────────────────────────
async function handleRotatePage(degrees: 90 | 180 | 270) {
  try {
    await store.rotatePage(degrees)
    $q.notify({ type: 'positive', message: `Page rotated ${degrees}°`, timeout: 1200 })
  } catch (err) {
    $q.notify({ type: 'negative', message: String(err) })
  }
}

// ── Metadata dialog ───────────────────────────────────────────────────────────
function openMetadata() {
  if (!store.doc) return
  $q.dialog({ component: MetadataDialog })
}

// ── Panel / sidebar ───────────────────────────────────────────────────────────
function togglePanel(panel: 'pages' | 'outline' | 'history') {
  if (activePanel.value === panel && sidebarOpen.value) {
    sidebarOpen.value = false
  } else {
    activePanel.value = panel
    sidebarOpen.value = true
  }
}

// ── Zoom / fit ────────────────────────────────────────────────────────────────
function resetZoom() { store.setScale(1.0) }

function fitWidth() {
  if (!store.doc) return
  try {
    const size = store.doc.page_size(store.currentPage)
    const pageW = size[0] ?? 595
    const available = window.innerWidth - (sidebarOpen.value ? 268 + 48 : 48) - 48
    store.setScale(Math.max(0.25, available / pageW))
  } catch { /* ignore */ }
}

function fitPage() {
  if (!store.doc) return
  try {
    const size = store.doc.page_size(store.currentPage)
    const pageH = size[1] ?? 842
    // Subtract header (≈148px) + status bar (28px)
    store.setScale(Math.max(0.25, (window.innerHeight - 176) / pageH))
  } catch { /* ignore */ }
}

// ── Search ────────────────────────────────────────────────────────────────────
function toggleSearch() { showSearch.value = !showSearch.value }

// ── Text style panel helpers ──────────────────────────────────────────────────
// When a text block is open for editing (`editing`), the panel drives the Rust
// engine's per-selection formatting and reflects the selection's resolved style
// (`store.textEditActiveStyle`). Otherwise it edits `store.textStyle` for the
// "Add Text" tool. The proxies below switch source/sink on that flag.
const editing = computed(() => store.textEditActiveStyle !== null)
const activeStyle = computed(() => store.textEditActiveStyle)

function hexToRgb01(hex: string): [number, number, number] {
  const h = hex.replace('#', '')
  return [
    parseInt(h.slice(0, 2), 16) / 255,
    parseInt(h.slice(2, 4), 16) / 255,
    parseInt(h.slice(4, 6), 16) / 255,
  ]
}
function rgb01ToHex(rgb: [number, number, number]): string {
  const c = (v: number) => Math.round(Math.max(0, Math.min(1, v)) * 255).toString(16).padStart(2, '0')
  return `#${c(rgb[0])}${c(rgb[1])}${c(rgb[2])}`
}

const fontFamilyModel = computed<string>({
  get() {
    if (editing.value) {
      const f = activeStyle.value?.font
      if (f === null || f === undefined) return ''            // mixed selection
      // '' = block's own font: show its real name, not the last-used add-text font.
      return f === '' ? (store.textEditBlockFontName || store.textStyle.fontFamily) : f
    }
    return store.textStyle.fontFamily
  },
  set(v) {
    if (editing.value) store.textEditSetFont(v)
    else store.textStyle.fontFamily = v as TextStyle['fontFamily']
  },
})

const fontSizeModel = computed<number>({
  // Round to 0.1 so the value exactly matches a `fontSizeOptions` entry (the
  // <select> needs strict equality); the engine keeps the exact size until changed.
  get: () => {
    const raw = editing.value ? (activeStyle.value?.size ?? store.textStyle.fontSize) : store.textStyle.fontSize
    return Math.round(raw * 10) / 10
  },
  set(v) {
    const n = Number(v)
    if (editing.value) store.textEditSetSize(n)
    else store.textStyle.fontSize = n
  },
})

// Dropdown option lists. Both always include the CURRENT value so a block whose
// font/size isn't one of the defaults still displays correctly (recognition).
const fontFamilyOptions = computed<string[]>(() => {
  const base = store.availableFonts.length
    ? store.availableFonts
    : ['Helvetica', 'Times-Roman', 'Courier']
  const cur = fontFamilyModel.value
  return cur && !base.includes(cur) ? [cur, ...base] : base
})
const fontSizeOptions = computed<number[]>(() => {
  const cur = Math.round(fontSizeModel.value * 10) / 10
  const set = new Set<number>(fontSizes)
  if (Number.isFinite(cur) && cur > 0) set.add(cur)
  return [...set].sort((a, b) => a - b)
})

const currentColorHex = computed<string>(() => {
  if (editing.value) {
    const c = activeStyle.value?.color
    return c ? rgb01ToHex(c) : '#000000'                      // mixed → fallback for the input
  }
  return store.textStyle.color
})
function applyColorHex(hex: string) {
  if (editing.value) {
    const [r, g, b] = hexToRgb01(hex)
    store.textEditApplyColor(r, g, b)
  } else {
    store.textStyle.color = hex
  }
}

const boldActive = computed(() => (editing.value ? activeStyle.value?.bold === true : store.textStyle.bold))
const italicActive = computed(() => (editing.value ? activeStyle.value?.italic === true : store.textStyle.italic))
const underlineActive = computed(() => (editing.value ? activeStyle.value?.underline === true : store.textStyle.underline))
const strikeActive = computed(() => (editing.value ? activeStyle.value?.strike === true : store.textStyle.strike))

function toggleBold() {
  if (editing.value) store.textEditToggleBold()
  else store.textStyle.bold = !store.textStyle.bold
}
function toggleItalic() {
  if (editing.value) store.textEditToggleItalic()
  else store.textStyle.italic = !store.textStyle.italic
}
function toggleUnderline() { if (editing.value) store.textEditToggleUnderline(); else store.textStyle.underline = !store.textStyle.underline }
function toggleStrike() { if (editing.value) store.textEditToggleStrike(); else store.textStyle.strike = !store.textStyle.strike }

const alignIdx = computed<0 | 1 | 2>(() => {
  if (editing.value) {
    const a = activeStyle.value?.align
    return a === 'center' ? 1 : a === 'right' ? 2 : 0
  }
  return store.textStyle.align
})
function setAlign(idx: 0 | 1 | 2) {
  if (editing.value) store.textEditSetAlign(idx === 1 ? 'center' : idx === 2 ? 'right' : 'left')
  else store.textStyle.align = idx
}

function copyColor() {
  const hex = currentColorHex.value
  navigator.clipboard.writeText(hex).catch(() => {/* ignore */})
  $q.notify({ type: 'positive', message: 'Color copied: ' + hex, timeout: 1200 })
}

function addCustomColor() {
  const c = currentColorHex.value
  if (!textColorSwatches.value.includes(c)) {
    textColorSwatches.value.push(c)
  }
}

// ── Keyboard shortcuts ────────────────────────────────────────────────────────
function onKeyDown(e: KeyboardEvent) {
  const tag = (e.target as HTMLElement).tagName
  if (tag === 'INPUT' || tag === 'TEXTAREA' || (e.target as HTMLElement).isContentEditable) return

  if (e.ctrlKey || e.metaKey) {
    switch (e.key) {
      case 's': e.preventDefault(); handleSave(); break
      case 'z': e.preventDefault(); store.undo(); break
      case 'y': e.preventDefault(); store.redo(); break
      case 'p': e.preventDefault(); store.printPdf(); break
      case 'f': e.preventDefault(); if (store.doc) showSearch.value = true; break
      case '=': case '+': e.preventDefault(); if (store.doc) store.zoomIn(); break
      case '-': e.preventDefault(); if (store.doc) store.zoomOut(); break
      case '0': e.preventDefault(); if (store.doc) store.setScale(1.0); break
    }
    return
  }

  switch (e.key) {
    case 'ArrowLeft': case 'ArrowUp':    store.setPage(store.currentPage - 1); break
    case 'ArrowRight': case 'ArrowDown': store.setPage(store.currentPage + 1); break
    case 'Home':    store.setPage(0); break
    case 'End':     store.setPage(store.pageCount - 1); break
    case 'Escape':
      if (showSearch.value) showSearch.value = false
      else store.setTool('select')
      break
  }
}

onMounted(() => {
  window.addEventListener('keydown', onKeyDown)
  void store.loadAvailableFonts()   // populate the font-family dropdown
})
onBeforeUnmount(() => window.removeEventListener('keydown', onKeyDown))
</script>

<style scoped>
.pdf-loading-overlay {
  position: fixed;
  inset: 0;
  z-index: 5000;
  background: rgba(255, 255, 255, 0.82);
  backdrop-filter: blur(3px);
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: all;
  cursor: wait;
}

.pdf-loading-box {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
}

.pdf-loading-text {
  font-size: 14px;
  color: #555;
  letter-spacing: 0.02em;
}

.pdf-loading-fade-enter-active,
.pdf-loading-fade-leave-active {
  transition: opacity 0.25s ease;
}
.pdf-loading-fade-enter-from,
.pdf-loading-fade-leave-to {
  opacity: 0;
}
</style>
