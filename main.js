(() => {
  const root = document.documentElement;
  const $ = s => document.querySelector(s);
  const zh = () => root.lang === 'zh-CN';
  const isDark = () => root.dataset.theme === 'dark';
  const links = Array.from(document.querySelectorAll('nav a'));
  const menu = $('#navigation');
  const menuBtn = $('#toggle');
  const amber = $('#amber');
  const bubble = $('.speech');
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  function remember(key, value) {
    try { localStorage.setItem(key, value); } catch { /* Local preview or private mode */ }
  }

  function setMenu(open) {
    menu.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
  }
  menuBtn.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
  document.addEventListener('click', e => {
    if (!menuBtn.contains(e.target)) setMenu(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menu.classList.contains('open')) {
      setMenu(false);
      menuBtn.focus();
    }
  });
  document.querySelector('header').addEventListener('focusout', e => {
    if (!e.currentTarget.contains(e.relatedTarget)) setMenu(false);
  });

  function currentSection() {
    const end = window.scrollY + innerHeight >= root.scrollHeight - 3;
    const active = end ? links.at(-1) : links.filter(a =>
      $(a.hash).getBoundingClientRect().top < innerHeight * 0.24 + 42
    ).at(-1) || links[0];
    for (const a of links) {
      if (a === active) a.setAttribute('aria-current', 'location');
      else a.removeAttribute('aria-current');
    }
  }
  addEventListener('scroll', currentSection, {passive:true});
  addEventListener('resize', currentSection);
  addEventListener('load', currentSection);

  function buttonLabel(btn, label) {
    btn.title = label;
    btn.setAttribute('aria-label', label);
  }
  const description = $('meta[name="description"]');
  const englishDescription = description.content;
  function updateLanguage() {
    document.title = zh() ? '陈子昂 | 南开大学' : 'Ziang Chen | Nankai University';
    $('meta[property="og:title"]').content = document.title;
    description.content = zh() ? '陈子昂，南开大学软件工程硕士研究生，研究智能运维、日志分析、强化学习与故障诊断智能体。' : englishDescription;
    $('meta[property="og:description"]').content = description.content;
    buttonLabel($('#theme'), zh() ? (isDark() ? '切换浅色' : '切换深色') : (isDark() ? 'Light mode' : 'Dark mode'));
    buttonLabel($('#language'), zh() ? 'Switch to English' : '切换到中文');
    buttonLabel(menuBtn,zh() ? '导航菜单' : 'Menu');
    buttonLabel(amber,zh() ? '摸摸琥珀' : 'Pet Amber');
    document.querySelectorAll('.thumb').forEach(thumb => {
      const title = zh() ? thumb.dataset.zh : thumb.dataset.title;
      thumb.querySelector('img').alt = title;
      buttonLabel(thumb, (zh() ? '放大查看 · ' : 'Enlarge · ') + title);
    });
    $('meta[name="theme-color"]').content = isDark() ? '#172320' : '#fcfbf6';
    currentSection();
  }
  $('#theme').addEventListener('click', () => {
    root.dataset.theme = isDark() ? 'light' : 'dark';
    remember('theme', root.dataset.theme);
    updateLanguage();
  });
  $('#language').addEventListener('click', () => {
    bubble.classList.remove('show');
    const reading = Array.from(document.querySelectorAll('section, .paper')).filter(
      el => el.getBoundingClientRect().top < 140
    ).at(-1);
    const before = reading?.getBoundingClientRect().top;
    root.lang = zh() ? 'en' : 'zh-CN';
    remember('language', root.lang);
    if (reading && scrollY > 10) {
      scrollBy({top: reading.getBoundingClientRect().top - before, behavior:'instant'});
    }
    updateLanguage();
  });
  document.querySelectorAll('[data-summary]').forEach(btn => {
    const text = document.getElementById(btn.getAttribute('aria-controls'));
    btn.addEventListener('click', () => {
      text.hidden = !text.hidden;
      btn.setAttribute('aria-expanded', String(!text.hidden));
    });
  });

  const archive = $('#archive');
  const older = $('.older');
  older.addEventListener('click', () => {
    archive.hidden = !archive.hidden;
    older.setAttribute('aria-expanded', String(!archive.hidden));
  });

  const viewer = $('#figure-viewer');
  const large = $('#large-figure');
  const scroller = $('.figure-scroll');
  const zoomButton = $('.zoom');
  function zoomView(on, x = .5, y = .5) {
    viewer.classList.toggle('zoomed', on);
    zoomButton.setAttribute('aria-pressed', String(on));
    zoomButton.textContent = on ? (zh() ? '适应窗口' : 'Fit to window') : (zh() ? '原始尺寸' : 'Actual size');
    scroller.scrollLeft = on ? x * large.clientWidth - scroller.clientWidth / 2 : 0;
    scroller.scrollTop = on ? y * large.clientHeight - scroller.clientHeight / 2 : 0;
  }
  document.querySelectorAll('.thumb').forEach(thumb => {
    thumb.addEventListener('click', e => {
      if (!viewer.showModal || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      const data = thumb.dataset;
      const title = zh() ? '图 ' + data.figure + ' · ' + data.zh : 'Fig. ' + data.figure + ' · ' + data.title;
      $('#figure-title').textContent = title;
      $('#source-page').href = data.pdf;
      $('#source-page').textContent = zh() ? '原文第 ' + data.page + ' 页 ↗' : 'PDF · Page ' + data.page + ' ↗';
      buttonLabel($('.dismiss'), zh() ? '关闭' : 'Close');
      large.alt = title;
      large.src = thumb.href;
      viewer.showModal();
      zoomView(false);
    });
  });
  zoomButton.addEventListener('click', () => zoomView(!viewer.classList.contains('zoomed')));
  large.addEventListener('click', e => {
    const box = large.getBoundingClientRect();
    zoomView(!viewer.classList.contains('zoomed'), (e.clientX - box.left) / box.width, (e.clientY - box.top) / box.height);
  });
  $('.dismiss').addEventListener('click', () => viewer.close());
  viewer.addEventListener('click', e => {
    if (e.target === viewer) viewer.close();
  });
  viewer.addEventListener('close', () => {
    viewer.classList.remove('zoomed');
    large.removeAttribute('src');
  });

  const lines = [
    ['Hi, I’m Amber!', '喵，我是琥珀！'],
    ['I supervise the keyboard.', '我负责看管键盘。'],
    ['Alert! Empty food bowl.', '收到告警，猫碗空了！'],
    ['False alarm. Just hungry.', '误报，是我又馋了。'],
    ['Incident resolved. Nap time!', '故障已解决，睡觉啦。']
  ];
  let turn = 0, hideTimer;
  function pet() {
    clearTimeout(hideTimer);
    if (amber.getBoundingClientRect().top < 95 || amber.getBoundingClientRect().bottom > innerHeight)
      window.scrollTo({top:0,behavior:reduceMotion.matches ? 'instant' : 'smooth'});
    bubble.textContent = lines[turn++ % lines.length][zh() ? 1 : 0];
    bubble.classList.add('show');
    if (!reduceMotion.matches && amber.animate) {
      amber.animate([{transform:'scale(1)'},{transform:'scale(.96) rotate(-6deg)'},{transform:'scale(1.03) rotate(3deg)'},{transform:'scale(1)'}],{duration:460});
      for (const el of document.querySelectorAll('.twinkle')) {
        el.animate([{transform:'scale(1)'},{transform:'scale(1.55) rotate(70deg)'},{transform:'scale(1) rotate(90deg)'}],{duration:480});
      }
    }
    hideTimer = setTimeout(() => bubble.classList.remove('show'),3200);
  }
  document.querySelectorAll('.meet, #amber').forEach(button => button.addEventListener('click',pet));
  updateLanguage();
})();
