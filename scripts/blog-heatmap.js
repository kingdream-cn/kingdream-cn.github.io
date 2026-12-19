'use strict'

/**
 * 静态博客写作热力图（GitHub Contributions 风格）
 * 构建期直接输出 HTML，零外部网络请求、零首屏卡顿。
 * 色阶按当天发文数量与字数权重分级，点击有文章的色块可直接跳转。
 */

function escapeHtml (str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function formatDateKey (d) {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

function countWords (post) {
  const raw = (post._content || post.content || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/[#>*`~\[\]()!_-]/g, ' ')
  const cn = (raw.match(/[\u4e00-\u9fa5]/g) || []).length
  const en = (raw.replace(/[\u4e00-\u9fa5]/g, ' ').match(/[a-zA-Z0-9]+/g) || []).length
  return cn + en
}

function getLevel (posts, totalWords) {
  if (!posts || posts.length === 0) return 0
  if (posts.length >= 2 || totalWords >= 5000) return 4
  if (totalWords >= 3000) return 3
  if (totalWords >= 1500) return 2
  return 1
}

function formatWordTotal (total) {
  if (total >= 10000) {
    return `${(total / 10000).toFixed(1)} 万字`
  }
  return `${total} 字`
}

hexo.extend.helper.register('blog_heatmap', function () {
  const posts = this.site.posts ? this.site.posts.toArray() : []
  const urlFor = this.url_for.bind(this)

  // 聚合每日文章
  const dayMap = new Map()
  let latestPostTime = 0
  let allTimeWords = 0

  posts.forEach(post => {
    if (!post.date) return
    // Hexo date 是 moment 对象，直接转 JS Date（使用站点的本地年月日）
    const d = typeof post.date.toDate === 'function' ? post.date.toDate() : new Date(post.date)
    if (Number.isNaN(d.getTime())) return
    if (d.getTime() > latestPostTime) latestPostTime = d.getTime()

    const key = formatDateKey(d)
    const words = countWords(post)
    allTimeWords += words

    if (!dayMap.has(key)) {
      dayMap.set(key, { posts: [], totalWords: 0 })
    }
    const entry = dayMap.get(key)
    entry.posts.push({
      title: post.title || '无标题',
      url: urlFor(post.path),
      words
    })
    entry.totalWords += words
  })

  // 终点取今天与最新文章日期的较晚者，保证新发布的文章始终在图内
  const now = new Date()
  const endDate = new Date(Math.max(now.getTime(), latestPostTime))
  endDate.setHours(0, 0, 0, 0)

  // 向前推 52 周并对齐到周日（共 53 列，贴合 GitHub 布局）
  const startDate = new Date(endDate)
  startDate.setDate(startDate.getDate() - 52 * 7 - endDate.getDay())

  const weeks = []
  let cursor = new Date(startDate)
  let yearPostCount = 0
  let yearWordCount = 0

  while (cursor <= endDate) {
    const week = []
    for (let dow = 0; dow < 7; dow++) {
      if (cursor <= endDate) {
        const key = formatDateKey(cursor)
        const entry = dayMap.get(key)
        if (entry) {
          yearPostCount += entry.posts.length
          yearWordCount += entry.totalWords
        }
        week.push({
          dateKey: key,
          month: cursor.getMonth() + 1,
          day: cursor.getDate(),
          entry: entry || null
        })
      } else {
        week.push(null)
      }
      cursor.setDate(cursor.getDate() + 1)
    }
    weeks.push(week)
  }

  // 计算月份标签（每列宽 14px：11px 格子 + 3px 间距）
  const monthLabels = []
  let lastMonth = -1
  weeks.forEach((week, colIdx) => {
    const firstValid = week.find(Boolean)
    if (!firstValid) return
    // 当该周包含某月 1~7 号（或首列）且月份变化时标注
    const monthStartCell = week.find(c => c && c.day <= 7)
    const m = monthStartCell ? monthStartCell.month : firstValid.month
    if (m !== lastMonth) {
      // 避免最右侧只剩 1 列时月份文字溢出
      if (colIdx < weeks.length - 1 || colIdx === 0) {
        monthLabels.push({ colIdx, label: `${m}月` })
        lastMonth = m
      }
    }
  })

  // 如果最左侧残月标签与下个月太近（< 3 列），隐藏首列残月避免文字重叠
  if (monthLabels.length >= 2 && monthLabels[1].colIdx - monthLabels[0].colIdx < 3) {
    monthLabels.shift()
  }

  const monthsHtml = monthLabels
    .map(m => `<span class="kd-hm-month" style="grid-column:${m.colIdx + 1}">${m.label}</span>`)
    .join('')

  const colsHtml = weeks
    .map((week, colIdx) => {
      const cells = week
        .map((cell, rowIdx) => {
          if (!cell) {
            return '<span class="kd-hm-cell is-empty" aria-hidden="true"></span>'
          }
          if (!cell.entry) {
            return `<span class="kd-hm-cell level-0" data-col="${colIdx}" data-row="${rowIdx}" data-tip="${cell.dateKey} · 无发布"></span>`
          }
          const level = getLevel(cell.entry.posts, cell.entry.totalWords)
          const firstPost = cell.entry.posts[0]
          const titles = cell.entry.posts.map(p => p.title).join(' / ')
          const tip = escapeHtml(`${cell.dateKey} · ${titles}（约 ${cell.entry.totalWords} 字）`)
          return `<a class="kd-hm-cell level-${level} has-post" data-col="${colIdx}" data-row="${rowIdx}" href="${escapeHtml(firstPost.url)}" data-tip="${tip}" aria-label="${tip}"></a>`
        })
        .join('')
      return `<div class="kd-hm-week">${cells}</div>`
    })
    .join('')

  return `
<section class="kd-heatmap" aria-label="博客写作热力图" data-cols="${weeks.length}">
  <div class="kd-hm-header">
    <div class="kd-hm-summary">
      <span class="kd-hm-count">近一年发布了 <strong>${yearPostCount}</strong> 篇文章</span>
      <span class="kd-hm-sep">·</span>
      <span class="kd-hm-words">累计 ${formatWordTotal(yearWordCount || allTimeWords)}</span>
    </div>
    <div class="kd-hm-actions">
      <span class="kd-hm-hint">点击亮色格子直达文章</span>
      <button type="button" class="kd-snake-toggle" aria-pressed="true" title="暂停或开启热力图贪吃蛇动画">贪吃蛇 · 开</button>
    </div>
  </div>
  <div class="kd-hm-scroll">
    <div class="kd-hm-matrix">
      <div class="kd-hm-months" style="grid-template-columns:repeat(${weeks.length}, 11px)">${monthsHtml}</div>
      <div class="kd-hm-body">
        <div class="kd-hm-weekdays" aria-hidden="true">
          <span></span><span>一</span><span></span><span>三</span><span></span><span>五</span><span></span>
        </div>
        <div class="kd-hm-weeks">${colsHtml}</div>
      </div>
    </div>
  </div>
  <div class="kd-hm-footer">
    <span class="kd-hm-note">色阶按当日发文篇幅自动计算</span>
    <div class="kd-hm-legend" aria-hidden="true">
      <span>少</span>
      <i class="kd-hm-cell level-0"></i>
      <i class="kd-hm-cell level-1"></i>
      <i class="kd-hm-cell level-2"></i>
      <i class="kd-hm-cell level-3"></i>
      <i class="kd-hm-cell level-4"></i>
      <span>多</span>
    </div>
  </div>
  <div class="kd-hm-tooltip" role="tooltip" hidden></div>
</section>`
})
