/* Lightweight tooltip + BFS snake animation for static blog heatmap */
(function () {
  'use strict'

  function initHeatmap () {
    var container = document.querySelector('.kd-heatmap')
    if (!container) return

    /* ---------- 1. Tooltip (event delegation) ---------- */
    var tip = container.querySelector('.kd-hm-tooltip')
    if (tip) {
      function showTip (target) {
        var text = target.getAttribute('data-tip')
        if (!text) return
        tip.textContent = text
        tip.hidden = false

        var rect = target.getBoundingClientRect()
        var tipRect = tip.getBoundingClientRect()
        var left = rect.left + rect.width / 2 - tipRect.width / 2
        var top = rect.top - tipRect.height - 8

        if (left < 8) left = 8
        if (left + tipRect.width > window.innerWidth - 8) {
          left = window.innerWidth - tipRect.width - 8
        }
        if (top < 8) top = rect.bottom + 8

        tip.style.left = left + 'px'
        tip.style.top = top + 'px'
      }

      function hideTip () {
        tip.hidden = true
      }

      container.addEventListener('mouseover', function (e) {
        var cell = e.target.closest('.kd-hm-cell[data-tip]')
        if (cell) showTip(cell)
      })
      container.addEventListener('mouseout', function (e) {
        var cell = e.target.closest('.kd-hm-cell[data-tip]')
        if (cell) hideTip()
      })
      container.addEventListener('focusin', function (e) {
        var cell = e.target.closest('.kd-hm-cell[data-tip]')
        if (cell) showTip(cell)
      })
      container.addEventListener('focusout', hideTip)
      window.addEventListener('scroll', hideTip, { passive: true })
    }

    /* ---------- 2. Ultra-lightweight BFS Snake ---------- */
    var cells = container.querySelectorAll('.kd-hm-cell[data-col][data-row]')
    if (!cells.length) return

    var grid = new Map()
    var postKeys = []
    var maxCol = 0

    cells.forEach(function (el) {
      var c = parseInt(el.getAttribute('data-col'), 10)
      var r = parseInt(el.getAttribute('data-row'), 10)
      var key = c + ',' + r
      grid.set(key, { el: el, c: c, r: r, hasPost: el.classList.contains('has-post') })
      if (c > maxCol) maxCol = c
      if (el.classList.contains('has-post')) postKeys.push(key)
    })

    if (!postKeys.length) return

    var SNAKE_CLASSES = ['snake-head', 'snake-body-1', 'snake-body-2', 'snake-body-3']
    var DIRS = [[1, 0], [0, 1], [0, -1], [-1, 0]]
    var STEP_MS = 145
    var RESET_DELAY_MS = 1100

    var snake = []
    var maxLen = 4
    var eaten = new Set()
    var path = []
    var timerId = null
    var resetTimerId = null
    var inView = true
    var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    var userEnabled = !reduceMotion

    var toggleBtn = container.querySelector('.kd-snake-toggle')
    function syncToggleUI () {
      if (!toggleBtn) return
      toggleBtn.setAttribute('aria-pressed', userEnabled ? 'true' : 'false')
      toggleBtn.textContent = userEnabled ? '贪吃蛇 · 开' : '贪吃蛇 · 停'
    }

    function clearSnakeVisual () {
      for (var i = 0; i < snake.length; i++) {
        var node = grid.get(snake[i])
        if (node) node.el.classList.remove.apply(node.el.classList, SNAKE_CLASSES)
      }
    }

    function renderSnake () {
      for (var i = 0; i < snake.length; i++) {
        var node = grid.get(snake[i])
        if (!node) continue
        var cls = i === 0 ? 'snake-head' : i <= 2 ? 'snake-body-1' : i <= 5 ? 'snake-body-2' : 'snake-body-3'
        node.el.classList.add(cls)
      }
    }

    function clearEatenVisual () {
      eaten.forEach(function (key) {
        var node = grid.get(key)
        if (node) node.el.classList.remove('is-eaten')
      })
      eaten.clear()
    }

    function resetRound () {
      clearSnakeVisual()
      clearEatenVisual()
      maxLen = 4
      path = []
      // 从左侧中间行进入，视觉更自然
      var startRow = 3
      var startKey = '0,' + startRow
      if (!grid.has(startKey)) startKey = Array.from(grid.keys())[0]
      snake = [startKey]
      renderSnake()
    }

    function findPathToNearestPost (startKey, avoidBody) {
      var blocked = new Set()
      if (avoidBody) {
        // 允许踩入蛇尾（因为蛇尾即将移走）
        for (var i = 1; i < snake.length - 1; i++) blocked.add(snake[i])
      }
      var queue = [startKey]
      var parent = new Map()
      parent.set(startKey, null)
      var headIdx = 0

      while (headIdx < queue.length) {
        var cur = queue[headIdx++]
        var node = grid.get(cur)
        if (!node) continue

        if (cur !== startKey && node.hasPost && !eaten.has(cur)) {
          var result = []
          var p = cur
          while (p && p !== startKey) {
            result.push(p)
            p = parent.get(p)
          }
          result.reverse()
          return result
        }

        for (var d = 0; d < DIRS.length; d++) {
          var nc = node.c + DIRS[d][0]
          var nr = node.r + DIRS[d][1]
          if (nc < 0 || nc > maxCol || nr < 0 || nr > 6) continue
          var nextKey = nc + ',' + nr
          if (!grid.has(nextKey) || parent.has(nextKey) || blocked.has(nextKey)) continue
          parent.set(nextKey, cur)
          queue.push(nextKey)
        }
      }
      return null
    }

    function step () {
      if (!userEnabled || !inView || document.hidden) return

      // 检查是否全部吃完了
      if (eaten.size >= postKeys.length) {
        stopLoop()
        resetTimerId = window.setTimeout(function () {
          resetRound()
          if (userEnabled && inView && !document.hidden) startLoop()
        }, RESET_DELAY_MS)
        return
      }

      if (!path.length) {
        path = findPathToNearestPost(snake[0], true) || findPathToNearestPost(snake[0], false) || []
        if (!path.length) {
          resetRound()
          return
        }
      }

      var nextKey = path.shift()
      clearSnakeVisual()
      snake.unshift(nextKey)

      var targetNode = grid.get(nextKey)
      if (targetNode && targetNode.hasPost && !eaten.has(nextKey)) {
        eaten.add(nextKey)
        targetNode.el.classList.add('is-eaten')
        if (maxLen < 9) maxLen += 1
        path = []
      }

      while (snake.length > maxLen) {
        snake.pop()
      }
      renderSnake()
    }

    function startLoop () {
      if (timerId !== null || !userEnabled || !inView || document.hidden) return
      timerId = window.setInterval(step, STEP_MS)
    }

    function stopLoop () {
      if (timerId !== null) {
        window.clearInterval(timerId)
        timerId = null
      }
      if (resetTimerId !== null) {
        window.clearTimeout(resetTimerId)
        resetTimerId = null
      }
    }

    if (toggleBtn) {
      toggleBtn.addEventListener('click', function () {
        userEnabled = !userEnabled
        syncToggleUI()
        if (userEnabled) {
          if (!snake.length) resetRound()
          startLoop()
        } else {
          stopLoop()
          clearSnakeVisual()
          clearEatenVisual()
        }
      })
    }

    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        inView = entries[0] && entries[0].isIntersecting
        if (inView) startLoop()
        else stopLoop()
      }, { threshold: 0.05 })
      io.observe(container)
    }

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) stopLoop()
      else startLoop()
    })

    syncToggleUI()
    if (userEnabled) {
      resetRound()
      startLoop()
    }
  }

  function initCopyEmail () {
    var toastTimer = null

    function showToast (msg) {
      var toast = document.querySelector('.kd-toast')
      if (!toast) {
        toast = document.createElement('div')
        toast.className = 'kd-toast'
        toast.setAttribute('role', 'status')
        document.body.appendChild(toast)
      }
      toast.textContent = msg
      toast.classList.add('is-show')
      if (toastTimer) window.clearTimeout(toastTimer)
      toastTimer = window.setTimeout(function () {
        toast.classList.remove('is-show')
      }, 2200)
    }

    function copyText (text) {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        return navigator.clipboard.writeText(text)
      }
      return new Promise(function (resolve, reject) {
        try {
          var ta = document.createElement('textarea')
          ta.value = text
          ta.style.position = 'fixed'
          ta.style.opacity = '0'
          document.body.appendChild(ta)
          ta.select()
          document.execCommand('copy')
          document.body.removeChild(ta)
          resolve()
        } catch (err) {
          reject(err)
        }
      })
    }

    document.addEventListener('click', function (e) {
      var btn = e.target.closest('.kd-copy-email')
      if (!btn) return
      var email = btn.getAttribute('data-email')
      if (!email) return
      copyText(email).then(function () {
        showToast('已复制邮箱：' + email)
      }).catch(function () {
        window.prompt('请手动复制邮箱地址：', email)
      })
    })
  }

  function boot () {
    initCopyEmail()
    initHeatmap()
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot)
  } else {
    boot()
  }
})()
