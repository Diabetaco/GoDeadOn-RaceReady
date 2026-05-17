// renderer.js – runs in the Electron renderer process
// Software catalog is loaded from software-catalog.js (runs first via index.html)

;(async () => {
  const SOFTWARE_CATALOG = window.SOFTWARE_CATALOG

  // ── State ──────────────────────────────────────────────────────────────────
  const selected       = new Set()
  const downloadedFiles = new Map() // id → full file path
  let activeCategory   = 'All'
  let searchQuery      = ''
  let downloadDir      = ''

  // ── DOM refs ───────────────────────────────────────────────────────────────
  const grid          = document.getElementById('software-grid')
  const emptyState    = document.getElementById('empty-state')
  const filterTabs    = document.getElementById('filter-tabs')
  const searchInput   = document.getElementById('search-input')
  const statSelected  = document.getElementById('stat-selected')
  const statTotal     = document.getElementById('stat-total')
  const installCount  = document.getElementById('install-count')
  const btnInstall    = document.getElementById('btn-install-selected')
  const installPanel  = document.getElementById('install-panel')
  const installQueue  = document.getElementById('install-queue')
  const overallBar    = document.getElementById('overall-progress-bar')
  const overallLabel  = document.getElementById('overall-progress-label')

  // ── Title bar ──────────────────────────────────────────────────────────────
  document.getElementById('btn-minimize').addEventListener('click', () => window.raceReady.minimize())
  document.getElementById('btn-maximize').addEventListener('click', () => window.raceReady.maximize())
  document.getElementById('btn-close').addEventListener('click', () => window.raceReady.close())
  document.getElementById('install-panel-close').addEventListener('click', () => installPanel.classList.add('hidden'))

  // ── Load download dir + scan for already-downloaded files ─────────────────
  downloadDir = await window.raceReady.getDownloadDir()
  document.getElementById('download-dir-label').textContent = downloadDir
  document.getElementById('open-folder-btn').addEventListener('click', () => window.raceReady.openDownloadsFolder())

  const existingFiles = await window.raceReady.getDownloadedFiles()
  SOFTWARE_CATALOG.forEach(sw => {
    const filename = sw.filename || `${sw.id}-installer.exe`
    if (existingFiles.includes(filename)) {
      const fullPath = `${downloadDir}\\${filename}`
      downloadedFiles.set(sw.id, fullPath)
    }
  })

  // ── Build category filter tabs ─────────────────────────────────────────────
  const categories = ['All', ...new Set(SOFTWARE_CATALOG.map(s => s.category))]

  categories.forEach(cat => {
    if (cat === 'All') return // already in HTML
    const btn = document.createElement('button')
    btn.className = 'filter-tab'
    btn.dataset.cat = cat
    btn.textContent = cat
    filterTabs.appendChild(btn)
  })

  filterTabs.addEventListener('click', (e) => {
    const btn = e.target.closest('.filter-tab')
    if (!btn) return
    document.querySelectorAll('.filter-tab').forEach(b => b.classList.remove('active'))
    btn.classList.add('active')
    activeCategory = btn.dataset.cat
    renderGrid()
  })

  // ── Search ─────────────────────────────────────────────────────────────────
  searchInput.addEventListener('input', () => {
    searchQuery = searchInput.value.toLowerCase().trim()
    renderGrid()
  })

  // ── Select all / deselect all ──────────────────────────────────────────────
  document.getElementById('btn-select-all').addEventListener('click', () => {
    getFilteredSoftware().forEach(s => selected.add(s.id))
    updateAllCards()
    updateStats()
  })

  document.getElementById('btn-deselect-all').addEventListener('click', () => {
    selected.clear()
    updateAllCards()
    updateStats()
  })

  // ── Install button ─────────────────────────────────────────────────────────
  btnInstall.addEventListener('click', () => startInstallation())

  // ── Category icon map ──────────────────────────────────────────────────────
  const CATEGORY_ICONS = {
    'EFI Tuning':      '⚡',
    'Ignition':        '🔥',
    'Data Logging':    '📈',
    'Air/Fuel':        '💨',
    'Nitrous':         '💥',
    'Launch / Timing': '🚦',
    'Suspension':      '🔩',
    'Diagnostics':     '🔍',
  }

  // ── Icon helper (emoji string, https:// URL, or null → safe HTML) ────────
  function iconHtml(sw, size = 26) {
    const val = sw.icon
    if (val && val.startsWith('http')) {
      return `<img src="${val}" alt="${sw.name}" style="width:${size}px;height:${size}px;object-fit:contain;border-radius:4px;">`
    }
    if (val) return val
    // null / undefined → first letter of vendor as placeholder
    return `<span style="font-size:${Math.round(size * 0.65)}px;font-weight:800;color:var(--text3);line-height:1;">${sw.vendor.charAt(0).toUpperCase()}</span>`
  }
  function getFilteredSoftware() {
    return SOFTWARE_CATALOG.filter(s => {
      const matchCat = activeCategory === 'All' || s.category === activeCategory
      const q = searchQuery
      const matchSearch = !q || s.name.toLowerCase().includes(q) ||
        s.vendor.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q) ||
        s.tags.some(t => t.toLowerCase().includes(q)) ||
        s.category.toLowerCase().includes(q)
      return matchCat && matchSearch
    })
  }

  // ── Render grid ────────────────────────────────────────────────────────────
  function renderGrid() {
    const filtered = getFilteredSoftware()
    grid.innerHTML = ''

    if (filtered.length === 0) {
      emptyState.classList.remove('hidden')
    } else {
      emptyState.classList.add('hidden')
      filtered.forEach(sw => grid.appendChild(createCard(sw)))
    }

    statTotal.textContent = SOFTWARE_CATALOG.length
  }

  // ── Create a software card ─────────────────────────────────────────────────
  function createCard(sw) {
    const isSelected = selected.has(sw.id)
    const card = document.createElement('div')
    card.className = `software-card${isSelected ? ' selected' : ''}`
    card.dataset.id = sw.id

    const icon = iconHtml(sw)
    const tagsHtml = sw.tags.slice(0, 3).map(t =>
      `<span class="card-tag">${t}</span>`
    ).join('')

    card.innerHTML = `
      <div class="card-top">
        <div class="card-info">
          <div class="card-icon">${icon}</div>
          <div class="card-meta">
            <div class="card-name">${sw.name}</div>
            <div class="card-vendor">${sw.vendor}</div>
          </div>
        </div>
        <div class="card-checkbox"></div>
      </div>
      <p class="card-desc">${sw.description}</p>
      <div class="card-footer">
        <div class="card-tags">${tagsHtml}</div>
        <div class="card-actions">
          ${sw.popular ? '<span class="card-badge-popular">Popular</span>' : ''}
          ${downloadedFiles.has(sw.id) ? `<button class="run-btn" data-path="${downloadedFiles.get(sw.id)}">▶ Run</button>` : ''}
          <button class="card-link-btn" title="Open download page" data-url="${sw.pageUrl || sw.downloadUrl || '#'}">
            <svg viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M6 3H3a1 1 0 00-1 1v9a1 1 0 001 1h9a1 1 0 001-1v-3" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>
              <path d="M9 2h5v5" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M14 2L8 8" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>
            </svg>
          </button>
        </div>
      </div>
      <div class="card-status-bar" id="status-bar-${sw.id}">
        <div class="card-status-fill" id="status-fill-${sw.id}" style="width:0%"></div>
      </div>
    `

    card.addEventListener('click', (e) => {
      if (e.target.closest('.card-link-btn')) return
      toggleSelected(sw.id, card)
    })

    card.querySelector('.card-link-btn').addEventListener('click', (e) => {
      e.stopPropagation()
      const url = e.currentTarget.dataset.url
      if (url && url !== '#') window.raceReady.openExternal(url)
    })

    const runBtn = card.querySelector('.run-btn')
    if (runBtn) {
      runBtn.addEventListener('click', (e) => {
        e.stopPropagation()
        window.raceReady.launchFile(e.currentTarget.dataset.path)
      })
    }

    return card
  }

  // ── Toggle selection ───────────────────────────────────────────────────────
  function toggleSelected(id, card) {
    if (selected.has(id)) {
      selected.delete(id)
      card.classList.remove('selected')
    } else {
      selected.add(id)
      card.classList.add('selected')
    }
    updateStats()
  }

  function updateAllCards() {
    document.querySelectorAll('.software-card').forEach(card => {
      const id = card.dataset.id
      if (selected.has(id)) card.classList.add('selected')
      else card.classList.remove('selected')
    })
  }

  function updateStats() {
    const count = selected.size
    statSelected.textContent = count
    installCount.textContent = count
    btnInstall.disabled = count === 0
  }

  // ── Installation ───────────────────────────────────────────────────────────
  async function startInstallation() {
    if (selected.size === 0) return

    const queue = SOFTWARE_CATALOG.filter(s => selected.has(s.id))
    installPanel.classList.remove('hidden')
    installQueue.innerHTML = ''

    queue.forEach(sw => {
      const item = document.createElement('div')
      item.className = 'queue-item'
      item.id = `qi-${sw.id}`
      item.innerHTML = `
        <div class="card-icon" style="width:32px;height:32px;font-size:14px">${iconHtml(sw, 22)}</div>
        <span class="queue-item-name">${sw.name}</span>
        <div class="queue-progress">
          <div class="queue-progress-bar">
            <div class="queue-progress-fill" id="qpf-${sw.id}" style="width:0%"></div>
          </div>
        </div>
        <span class="queue-item-status pending" id="qs-${sw.id}">Pending</span>
      `
      installQueue.appendChild(item)
    })

    let completed = 0

    for (const sw of queue) {
      setQueueStatus(sw.id, 'pending', 0)

      if (sw.downloadType === 'page') {
        setQueueStatus(sw.id, 'page', 100)
        window.raceReady.openExternal(sw.pageUrl)
        completed++
        updateOverall(completed, queue.length, `Opened: ${sw.name}`)
        await sleep(400)
      } else if (sw.downloadType === 'direct') {
        setQueueStatus(sw.id, 'downloading', 0)
        try {
          await window.raceReady.downloadAndInstall(sw)
        } catch (err) {
          setQueueStatus(sw.id, 'error', 0)
        }
        completed++
        updateOverall(completed, queue.length, `Done: ${sw.name}`)
      }
    }

    updateOverall(queue.length, queue.length, `All ${queue.length} items processed`)
    showToast(`Finished processing ${queue.length} item${queue.length > 1 ? 's' : ''}`)
  }

  function setQueueStatus(id, status, progress) {
    const statusEl = document.getElementById(`qs-${id}`)
    const fillEl   = document.getElementById(`qpf-${id}`)

    if (statusEl) {
      statusEl.className = `queue-item-status ${status}`
      const labels = {
        pending:     'Pending',
        downloading: 'Downloading…',
        installing:  'Installing…',
        complete:    'Complete ✓',
        error:       'Error ✗',
        page:        'Opened ↗',
      }
      statusEl.textContent = labels[status] || status
    }

    if (fillEl) {
      fillEl.style.width = `${progress}%`
      fillEl.className = `queue-progress-fill${status === 'complete' || status === 'page' ? ' done' : status === 'error' ? ' error' : ''}`
    }
  }

  function updateOverall(done, total, label) {
    const pct = Math.round((done / total) * 100)
    overallBar.style.width = `${pct}%`
    overallLabel.textContent = label || `${done} / ${total}`
  }

  // ── Progress events from main process ─────────────────────────────────────
  window.raceReady.onInstallProgress((data) => {
    const { id, progress, status, filePath } = data
    setQueueStatus(id, status, progress)

    // When a download completes, store the path and inject Run buttons
    if (status === 'complete' && filePath) {
      downloadedFiles.set(id, filePath)

      // Add Run button to the queue item
      const qItem = document.getElementById(`qi-${id}`)
      if (qItem && !qItem.querySelector('.run-btn')) {
        const runBtn = document.createElement('button')
        runBtn.className = 'run-btn'
        runBtn.dataset.path = filePath
        runBtn.textContent = '▶ Run'
        runBtn.addEventListener('click', () => window.raceReady.launchFile(filePath))
        qItem.insertBefore(runBtn, qItem.querySelector('.queue-progress'))
      }

      // Re-render the matching card so it picks up the Run button
      const card = document.querySelector(`.software-card[data-id="${id}"]`)
      if (card) {
        const sw = SOFTWARE_CATALOG.find(s => s.id === id)
        if (sw) card.replaceWith(createCard(sw))
      }
    }

    const bar  = document.getElementById(`status-bar-${id}`)
    const fill = document.getElementById(`status-fill-${id}`)
    if (bar && fill) {
      bar.classList.add('visible')
      fill.style.width = `${progress}%`
      if (status === 'complete') fill.classList.add('done')
      if (status === 'error') fill.classList.add('error-fill')
    }
  })

  // ── Toast ──────────────────────────────────────────────────────────────────
  function showToast(msg) {
    const toast = document.getElementById('toast')
    toast.textContent = msg
    toast.classList.remove('hidden')
    toast.classList.add('show')
    setTimeout(() => {
      toast.classList.remove('show')
      setTimeout(() => toast.classList.add('hidden'), 350)
    }, 3000)
  }

  function sleep(ms) { return new Promise(r => setTimeout(r, ms)) }

  // ── Init ───────────────────────────────────────────────────────────────────
  renderGrid()
  statTotal.textContent = SOFTWARE_CATALOG.length
})()
