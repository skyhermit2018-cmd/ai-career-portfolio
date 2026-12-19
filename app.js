/* ==========================================================================
   AI Career Portfolio — app.js
   순수 JavaScript + LocalStorage(ai_career_portfolio_v1) 기반 정적 웹앱
   외부 API·외부 라이브러리 의존 없음 (file://에서 index.html만 열어도 동작)
   ========================================================================== */
(function () {
  'use strict';

  /* ---------- 상수 ---------- */
  const STORAGE_KEY = 'ai_career_portfolio_v1';
  const SKILL_LEVELS = ['입문', '중급', '고급'];
  const CERT_STATUSES = ['준비 중', '응시 예정', '취득 완료'];
  const VIEWS = ['profile', 'skills', 'projects', 'certs', 'todos', 'preview'];
  const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];

  const ENTITIES = {
    skill: { key: 'skills', label: '역량', nameOf: function (x) { return x.name; } },
    project: { key: 'projects', label: '프로젝트·활동', nameOf: function (x) { return x.title; } },
    cert: { key: 'certificates', label: '자격증', nameOf: function (x) { return x.name; } },
    todo: { key: 'todos', label: '할 일', nameOf: function (x) { return x.title; } }
  };

  const FORM_TEXT = {
    skill: { add: '새 역량 추가', edit: '역량 수정', addBtn: '역량 추가', editBtn: '수정 저장' },
    project: { add: '새 프로젝트·활동 추가', edit: '프로젝트·활동 수정', addBtn: '프로젝트·활동 추가', editBtn: '수정 저장' },
    cert: { add: '새 자격증 추가', edit: '자격증 수정', addBtn: '자격증 추가', editBtn: '수정 저장' },
    todo: { add: '새 할 일 추가', edit: '할 일 수정', addBtn: '할 일 추가', editBtn: '수정 저장' }
  };

  /* ---------- 교육용 가상 초기 데이터 ---------- */
  const SEED_DATA = {
    profile: {
      name: '김하늘',
      targetRole: 'AI 서비스 기획 · 데이터 분석',
      intro: '데이터 속에서 사람의 불편을 찾아 서비스로 풀어내는 기획자를 목표로 공부하고 있는 대학생입니다. 교내 프로젝트와 활동을 통해 기획·분석·협업 경험을 차근차근 쌓고 있습니다.'
    },
    skills: [
      { id: 'seed-skill-1', name: 'Python 데이터 분석', level: '중급', goal: 'pandas로 공공데이터를 정제하고 시각화하는 미니 프로젝트 완성하기' },
      { id: 'seed-skill-2', name: 'SQL', level: '입문', goal: '기본 SELECT·JOIN 문법을 익히고 주 2회 쿼리 문제 풀기' },
      { id: 'seed-skill-3', name: '서비스 기획', level: '중급', goal: '사용자 인터뷰를 바탕으로 요구사항 정의서 작성해 보기' },
      { id: 'seed-skill-4', name: 'UX 리서치', level: '입문', goal: '설문·인터뷰 질문지를 직접 설계해 20명에게 검증 받기' },
      { id: 'seed-skill-5', name: '머신러닝 기초', level: '입문', goal: 'scikit-learn으로 분류 모델 하나를 끝까지 완성하기' }
    ],
    projects: [
      {
        id: 'seed-project-1',
        title: '교내 도서관 좌석 혼잡도 분석',
        period: '2026.03 ~ 2026.06',
        role: '데이터 분석 · 팀장(4인)',
        achievement: '좌석 예약 로그 3만 건을 분석해 시간대별 혼잡도를 시각화하고, 자습 시간대 추천 대시보드 프로토타입을 제작했습니다. 교내 데이터 분석 경진대회에서 우수상을 수상했습니다.'
      },
      {
        id: 'seed-project-2',
        title: '캠퍼스 셔틀 수요조사 앱 기획',
        period: '2025.09 ~ 2025.12',
        role: '서비스 기획 · 화면 설계',
        achievement: '재학생 180명 설문과 인터뷰를 정리해 정류장별 수요를 분석하고, 셔틀 시간표 개선 제안서를 학생복지팀에 전달했습니다.'
      },
      {
        id: 'seed-project-3',
        title: '온라인 스터디 매칭 서비스 프로토타입',
        period: '2026.07 ~ 2026.08',
        role: '팀 프로젝트(3인) · 화면 설계',
        achievement: '핵심 화면 8개를 프로토타입으로 만들고 사용성 테스트를 진행했습니다. 참여자 9명 중 8명이 “이해하기 쉽다”고 응답했습니다.'
      },
      {
        id: 'seed-project-4',
        title: 'AI 재활용품 분류 해커톤',
        period: '2026.09',
        role: '해커톤 팀원(4인)',
        achievement: '공개 이미지 분류 모델을 활용한 분리배출 안내 앱 아이디어를 구체화해 교내 해커톤 본선에 진출했습니다.'
      }
    ],
    certificates: [
      { id: 'seed-cert-1', name: '컴퓨터활용능력 2급', status: '취득 완료', acquiredDate: '2025-11-14' },
      { id: 'seed-cert-2', name: 'SQLD (SQL 개발자)', status: '준비 중', acquiredDate: '' },
      { id: 'seed-cert-3', name: '정보처리기사', status: '응시 예정', acquiredDate: '' },
      { id: 'seed-cert-4', name: 'ADsP (데이터분석 준전문가)', status: '준비 중', acquiredDate: '' }
    ],
    todos: [
      { id: 'seed-todo-1', title: '정보처리기사 필기 원서접수 일정 확인', dueDate: '2026-12-26', done: false },
      { id: 'seed-todo-2', title: 'SQLD 온라인 강의 2주 차 수강 완료', dueDate: '2026-12-22', done: false },
      { id: 'seed-todo-3', title: '포트폴리오 프로젝트 성과 정리', dueDate: '2026-12-24', done: true },
      { id: 'seed-todo-4', title: '자기소개서 경험 항목 초안 작성', dueDate: '2026-12-31', done: false },
      { id: 'seed-todo-5', title: '희망 기업 3곳 직무기술서 분석', dueDate: '2027-01-05', done: false },
      { id: 'seed-todo-6', title: '캠퍼스 취업지원센터 모의면접 신청', dueDate: '2026-12-29', done: true }
    ]
  };

  /* ---------- 상태 ---------- */
  let storageOk = true;
  let state = null;
  let loadedFromStorage = false;

  const ui = {
    view: 'profile',
    editing: { skill: null, project: null, cert: null, todo: null },
    search: { project: '', cert: '', certStatus: '전체' }
  };

  /* ---------- 유틸 ---------- */
  function $(id) {
    return document.getElementById(id);
  }

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  let uidCounter = 0;
  function uid() {
    uidCounter += 1;
    return 'id-' + Date.now().toString(36) + '-' + uidCounter.toString(36) + '-' + Math.random().toString(36).slice(2, 7);
  }

  function esc(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function truncate(value, max) {
    return typeof value === 'string' ? value.slice(0, max) : '';
  }

  function autoGrow(el) {
    if (!el) return;
    el.style.height = 'auto';
    const next = Math.max(104, el.scrollHeight + 2);
    el.style.height = next + 'px';
  }

  function isDateString(value) {
    return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value);
  }

  function pad2(n) {
    return String(n).padStart(2, '0');
  }

  function getTodayStr() {
    const now = new Date();
    return now.getFullYear() + '-' + pad2(now.getMonth() + 1) + '-' + pad2(now.getDate());
  }

  function formatDate(dateStr) {
    if (!isDateString(dateStr)) return dateStr || '';
    const parts = dateStr.split('-').map(Number);
    const dt = new Date(parts[0], parts[1] - 1, parts[2]);
    if (isNaN(dt.getTime())) return dateStr;
    return parts[0] + '.' + pad2(parts[1]) + '.' + pad2(parts[2]) + ' (' + WEEKDAYS[dt.getDay()] + ')';
  }

  /* ---------- 데이터 정규화 / 저장 ---------- */
  function normalizeState(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;

    const p = (raw.profile && typeof raw.profile === 'object' && !Array.isArray(raw.profile)) ? raw.profile : {};
    const arr = function (v) { return Array.isArray(v) ? v : []; };
    const objects = function (v) {
      return arr(v).filter(function (x) { return x && typeof x === 'object' && !Array.isArray(x); });
    };

    const profile = {
      name: truncate(p.name, 30),
      targetRole: truncate(p.targetRole, 60),
      intro: truncate(p.intro, 500)
    };

    const skills = objects(raw.skills).map(function (s) {
      return {
        id: (typeof s.id === 'string' && s.id) ? s.id : uid(),
        name: truncate(s.name, 40),
        level: SKILL_LEVELS.indexOf(s.level) !== -1 ? s.level : '입문',
        goal: truncate(s.goal, 120)
      };
    }).filter(function (s) { return s.name; });

    const projects = objects(raw.projects).map(function (pr) {
      return {
        id: (typeof pr.id === 'string' && pr.id) ? pr.id : uid(),
        title: truncate(pr.title, 80),
        period: truncate(pr.period, 40),
        role: truncate(pr.role, 60),
        achievement: truncate(pr.achievement, 500)
      };
    }).filter(function (pr) { return pr.title; });

    const certificates = objects(raw.certificates).map(function (c) {
      const status = CERT_STATUSES.indexOf(c.status) !== -1 ? c.status : '준비 중';
      return {
        id: (typeof c.id === 'string' && c.id) ? c.id : uid(),
        name: truncate(c.name, 60),
        status: status,
        acquiredDate: (status === '취득 완료' && isDateString(c.acquiredDate)) ? c.acquiredDate : ''
      };
    }).filter(function (c) { return c.name; });

    const todos = objects(raw.todos).map(function (t) {
      return {
        id: (typeof t.id === 'string' && t.id) ? t.id : uid(),
        title: truncate(t.title, 80),
        dueDate: isDateString(t.dueDate) ? t.dueDate : '',
        done: t.done === true
      };
    }).filter(function (t) { return t.title; });

    return { profile: profile, skills: skills, projects: projects, certificates: certificates, todos: todos };
  }

  function readStoredState() {
    let raw = null;
    try {
      raw = window.localStorage.getItem(STORAGE_KEY);
    } catch (err) {
      storageOk = false;
      return null;
    }
    if (!raw) return null;
    try {
      return normalizeState(JSON.parse(raw));
    } catch (err) {
      return null;
    }
  }

  function setSavedStatus(prefix) {
    const el = $('save-status');
    if (!el) return;
    if (!storageOk) {
      el.textContent = '⚠ 저장 공간을 사용할 수 없어요';
      el.classList.add('is-warn');
      return;
    }
    el.classList.remove('is-warn');
    const now = new Date();
    el.textContent = (prefix || '자동 저장됨') + ' · ' + pad2(now.getHours()) + ':' + pad2(now.getMinutes());
  }

  function saveState() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      storageOk = true;
    } catch (err) {
      storageOk = false;
    }
    setSavedStatus();
    return storageOk;
  }

  let toastTimer = null;
  function showToast(message) {
    const el = $('toast');
    if (!el) return;
    el.textContent = message;
    el.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      el.classList.remove('is-visible');
    }, 2400);
  }

  function commit(message) {
    const ok = saveState();
    renderAll();
    if (message) showToast(ok ? message : message + ' (브라우저 저장에는 실패했어요)');
  }

  /* ---------- 렌더링: 공통 ---------- */
  function findItem(kind, id) {
    const cfg = ENTITIES[kind];
    return (state[cfg.key] || []).find(function (x) { return x.id === id; }) || null;
  }

  function emptyStateHtml(title, desc) {
    return '<li class="empty-state"><p class="empty-title">' + esc(title) + '</p><p class="empty-desc">' + esc(desc) + '</p></li>';
  }

  function chipLevelClass(level) {
    if (level === '고급') return 'chip-cream';
    if (level === '중급') return 'chip-lav';
    return 'chip-mint';
  }

  function chipCertClass(status) {
    if (status === '취득 완료') return 'chip-mint';
    if (status === '응시 예정') return 'chip-lav';
    return 'chip-cream';
  }

  function getTodoStats() {
    const total = state.todos.length;
    const done = state.todos.filter(function (t) { return t.done; }).length;
    const rate = total ? Math.round((done / total) * 100) : 0;
    return { total: total, done: done, rate: rate };
  }

  /* ---------- 렌더링: 대시보드 ---------- */
  function renderDashboard() {
    const levelCounts = { '입문': 0, '중급': 0, '고급': 0 };
    state.skills.forEach(function (s) {
      levelCounts[s.level] = (levelCounts[s.level] || 0) + 1;
    });

    $('stat-skills').textContent = state.skills.length;
    $('stat-skills-note').textContent = state.skills.length
      ? '고급 ' + levelCounts['고급'] + ' · 중급 ' + levelCounts['중급'] + ' · 입문 ' + levelCounts['입문']
      : '아직 등록된 역량이 없어요';

    $('stat-projects').textContent = state.projects.length;
    const latest = state.projects.length ? state.projects[state.projects.length - 1] : null;
    $('stat-projects-note').textContent = latest ? '최근 기록 · ' + latest.title : '아직 등록된 활동이 없어요';

    const certTotal = state.certificates.length;
    const certDone = state.certificates.filter(function (c) { return c.status === '취득 완료'; }).length;
    const certPrep = state.certificates.filter(function (c) { return c.status === '준비 중'; }).length;
    const certSched = state.certificates.filter(function (c) { return c.status === '응시 예정'; }).length;
    $('stat-certs').textContent = certDone;
    $('stat-certs-note').textContent = certTotal
      ? '전체 ' + certTotal + '개 · 준비 중 ' + certPrep + ' · 응시 예정 ' + certSched
      : '아직 등록된 자격증이 없어요';

    const stats = getTodoStats();
    $('stat-rate').textContent = stats.rate;
    $('stat-todos-note').textContent = stats.total
      ? stats.total + '개 중 ' + stats.done + '개 완료'
      : '아직 등록된 할 일이 없어요';
    const dashProgress = $('dash-progress');
    dashProgress.setAttribute('aria-valuenow', String(stats.rate));
    dashProgress.setAttribute('aria-valuetext', stats.total + '개 중 ' + stats.done + '개 완료, ' + stats.rate + '%');
    $('dash-progress-fill').style.width = stats.rate + '%';
  }

  /* ---------- 렌더링: 역량 ---------- */
  function renderSkills() {
    const list = $('skill-list');
    $('skill-count').textContent = '전체 ' + state.skills.length + '개';

    if (!state.skills.length) {
      list.innerHTML = emptyStateHtml('아직 등록된 역량이 없어요', '위 입력란에서 지금 배우고 있는 역량을 첫 번째로 추가해 보세요.');
      return;
    }

    list.innerHTML = state.skills.map(function (s) {
      const editing = ui.editing.skill === s.id;
      return '' +
        '<li class="item' + (editing ? ' is-editing' : '') + '">' +
          '<div class="item-main">' +
            '<div class="item-head">' +
              '<h3 class="item-title">' + esc(s.name) + '</h3>' +
              '<span class="chip ' + chipLevelClass(s.level) + '">숙련도 ' + esc(s.level) + '</span>' +
              (editing ? '<span class="edit-chip">수정 중</span>' : '') +
            '</div>' +
            (s.goal
              ? '<p class="item-goal"><span class="item-label">학습 목표</span>' + esc(s.goal) + '</p>'
              : '<p class="item-goal item-goal-empty">학습 목표를 아직 정하지 않았어요.</p>') +
          '</div>' +
          '<div class="item-actions">' +
            '<button type="button" class="btn btn-small btn-ghost" data-action="edit-skill" data-id="' + esc(s.id) + '" aria-label="' + esc(s.name) + ' 수정">수정</button>' +
            '<button type="button" class="btn btn-small btn-danger-ghost" data-action="delete-skill" data-id="' + esc(s.id) + '" aria-label="' + esc(s.name) + ' 삭제">삭제</button>' +
          '</div>' +
        '</li>';
    }).join('');
  }

  /* ---------- 렌더링: 프로젝트·활동 ---------- */
  function getFilteredProjects() {
    const query = ui.search.project.trim().toLowerCase();
    if (!query) return state.projects;
    const terms = query.split(/\s+/).filter(Boolean);
    return state.projects.filter(function (p) {
      const haystack = [p.title, p.period, p.role, p.achievement].join(' ').toLowerCase();
      return terms.every(function (term) { return haystack.indexOf(term) !== -1; });
    });
  }

  function renderProjects() {
    const list = $('project-list');
    const items = getFilteredProjects();
    const total = state.projects.length;
    const query = ui.search.project.trim();

    $('project-count').textContent = query
      ? '검색 결과 ' + items.length + '건 / 전체 ' + total + '건'
      : '전체 ' + total + '건';

    if (!total) {
      list.innerHTML = emptyStateHtml('아직 등록된 프로젝트·활동이 없어요', '위 입력란에서 수업 프로젝트, 동아리, 공모전 경험을 첫 번째로 기록해 보세요.');
      return;
    }
    if (!items.length) {
      list.innerHTML = emptyStateHtml('검색 결과가 없어요', '‘' + query + '’와(과) 일치하는 프로젝트·활동이 없습니다. 다른 키워드로 검색해 보세요.');
      return;
    }

    list.innerHTML = items.map(function (p) {
      const editing = ui.editing.project === p.id;
      const metaParts = [];
      if (p.period) metaParts.push('<span class="item-meta-label">기간</span><span>' + esc(p.period) + '</span>');
      if (p.role) metaParts.push('<span class="item-meta-label">역할</span><span>' + esc(p.role) + '</span>');
      return '' +
        '<li class="item' + (editing ? ' is-editing' : '') + '">' +
          '<div class="item-main">' +
            '<div class="item-head">' +
              '<h3 class="item-title">' + esc(p.title) + '</h3>' +
              (editing ? '<span class="edit-chip">수정 중</span>' : '') +
            '</div>' +
            (metaParts.length ? '<p class="item-meta">' + metaParts.join('<span class="meta-dot" aria-hidden="true">·</span>') + '</p>' : '') +
            (p.achievement ? '<p class="item-text">' + esc(p.achievement) + '</p>' : '') +
          '</div>' +
          '<div class="item-actions">' +
            '<button type="button" class="btn btn-small btn-ghost" data-action="edit-project" data-id="' + esc(p.id) + '" aria-label="' + esc(p.title) + ' 수정">수정</button>' +
            '<button type="button" class="btn btn-small btn-danger-ghost" data-action="delete-project" data-id="' + esc(p.id) + '" aria-label="' + esc(p.title) + ' 삭제">삭제</button>' +
          '</div>' +
        '</li>';
    }).join('');
  }

  /* ---------- 렌더링: 자격증 ---------- */
  function getFilteredCerts() {
    const query = ui.search.cert.trim().toLowerCase();
    const status = ui.search.certStatus;
    return state.certificates.filter(function (c) {
      if (status !== '전체' && c.status !== status) return false;
      if (!query) return true;
      const haystack = [c.name, c.status, c.acquiredDate].join(' ').toLowerCase();
      return query.split(/\s+/).filter(Boolean).every(function (term) { return haystack.indexOf(term) !== -1; });
    });
  }

  function renderCertificates() {
    const list = $('cert-list');
    const items = getFilteredCerts();
    const total = state.certificates.length;
    const query = ui.search.cert.trim();
    const status = ui.search.certStatus;
    const filtered = Boolean(query) || status !== '전체';

    $('cert-count').textContent = filtered
      ? '검색 결과 ' + items.length + '건 / 전체 ' + total + '건'
      : '전체 ' + total + '건';

    if (!total) {
      list.innerHTML = emptyStateHtml('아직 등록된 자격증이 없어요', '취득한 자격증과 준비 중인 자격증을 위 입력란에서 추가해 보세요.');
      return;
    }
    if (!items.length) {
      const cond = [];
      if (query) cond.push('키워드 ‘' + query + '’');
      if (status !== '전체') cond.push('상태 ‘' + status + '’');
      list.innerHTML = emptyStateHtml('조건에 맞는 자격증이 없어요', cond.join(', ') + ' 조건과 일치하는 자격증이 없습니다. 검색어나 상태 필터를 바꿔 보세요.');
      return;
    }

    list.innerHTML = items.map(function (c) {
      const editing = ui.editing.cert === c.id;
      let dateText = '';
      if (c.status === '취득 완료') {
        dateText = c.acquiredDate
          ? '<span class="item-meta-label">취득일</span><span>' + esc(formatDate(c.acquiredDate)) + '</span>'
          : '<span class="item-meta-label">취득일</span><span class="item-meta-missing">미입력</span>';
      }
      return '' +
        '<li class="item' + (editing ? ' is-editing' : '') + '">' +
          '<div class="item-main">' +
            '<div class="item-head">' +
              '<h3 class="item-title">' + esc(c.name) + '</h3>' +
              '<span class="chip ' + chipCertClass(c.status) + '">' + esc(c.status) + '</span>' +
              (editing ? '<span class="edit-chip">수정 중</span>' : '') +
            '</div>' +
            (dateText ? '<p class="item-meta">' + dateText + '</p>' : '') +
          '</div>' +
          '<div class="item-actions">' +
            '<button type="button" class="btn btn-small btn-ghost" data-action="edit-cert" data-id="' + esc(c.id) + '" aria-label="' + esc(c.name) + ' 수정">수정</button>' +
            '<button type="button" class="btn btn-small btn-danger-ghost" data-action="delete-cert" data-id="' + esc(c.id) + '" aria-label="' + esc(c.name) + ' 삭제">삭제</button>' +
          '</div>' +
        '</li>';
    }).join('');
  }

  /* ---------- 렌더링: 취업 준비 ---------- */
  function dueMetaHtml(t) {
    const today = getTodayStr();
    const parts = [];
    if (t.done) {
      parts.push('<span class="chip chip-success">완료</span>');
    } else if (!t.dueDate) {
      parts.push('<span class="chip chip-gray">기한 없음</span>');
    } else if (t.dueDate < today) {
      parts.push('<span class="chip chip-danger">기한 지남</span>');
    } else if (t.dueDate === today) {
      parts.push('<span class="chip chip-cream">오늘 마감</span>');
    } else {
      parts.push('<span class="chip chip-lav">예정</span>');
    }
    if (t.dueDate) parts.push('<span class="todo-due">기한 ' + esc(formatDate(t.dueDate)) + '</span>');
    return parts.join('');
  }

  function renderTodos() {
    const stats = getTodoStats();

    $('todo-rate').textContent = stats.rate;
    $('todo-count-text').textContent = stats.total
      ? stats.total + '개 중 ' + stats.done + '개 완료'
      : '아직 등록된 할 일이 없어요';
    $('todo-count').textContent = '전체 ' + stats.total + '개';

    const progress = $('todo-progress');
    progress.setAttribute('aria-valuenow', String(stats.rate));
    progress.setAttribute('aria-valuetext', stats.done + '개 / ' + stats.total + '개 완료, ' + stats.rate + '%');
    $('todo-progress-fill').style.width = stats.rate + '%';

    const list = $('todo-list');
    if (!state.todos.length) {
      list.innerHTML = emptyStateHtml('아직 등록된 할 일이 없어요', '자격증 접수, 포트폴리오 정리, 모의면접처럼 준비할 일을 위 입력란에서 추가해 보세요.');
      return;
    }

    list.innerHTML = state.todos.map(function (t) {
      const editing = ui.editing.todo === t.id;
      return '' +
        '<li class="item todo-item' + (t.done ? ' is-done' : '') + (editing ? ' is-editing' : '') + '">' +
          '<label class="todo-label">' +
            '<input type="checkbox" class="todo-checkbox" data-id="' + esc(t.id) + '"' + (t.done ? ' checked' : '') + ' aria-label="' + esc(t.title) + ' 완료 여부">' +
            '<span class="todo-body">' +
              '<span class="todo-text">' + esc(t.title) + '</span>' +
              '<span class="todo-meta">' + dueMetaHtml(t) + (editing ? '<span class="edit-chip">수정 중</span>' : '') + '</span>' +
            '</span>' +
          '</label>' +
          '<div class="item-actions">' +
            '<button type="button" class="btn btn-small btn-ghost" data-action="edit-todo" data-id="' + esc(t.id) + '" aria-label="' + esc(t.title) + ' 수정">수정</button>' +
            '<button type="button" class="btn btn-small btn-danger-ghost" data-action="delete-todo" data-id="' + esc(t.id) + '" aria-label="' + esc(t.title) + ' 삭제">삭제</button>' +
          '</div>' +
        '</li>';
    }).join('');
  }

  /* ---------- 렌더링: 미리보기(이력서) ---------- */
  function renderPreview() {
    const root = $('resume-root');
    const p = state.profile;
    const stats = getTodoStats();
    const today = getTodayStr().replace(/-/g, '.');

    const nameHtml = p.name ? esc(p.name) : '<span class="resume-muted">이름을 입력해 주세요</span>';
    const roleHtml = p.targetRole ? esc(p.targetRole) : '<span class="resume-muted">관심 직무를 입력해 주세요</span>';
    const introHtml = p.intro ? esc(p.intro) : '<span class="resume-muted">프로필에서 자기소개를 입력하면 이곳에 표시됩니다.</span>';

    const skillsHtml = state.skills.length
      ? '<div class="resume-skill-grid">' + state.skills.map(function (s) {
          return '' +
            '<div class="resume-skill">' +
              '<div class="resume-row-between">' +
                '<h4 class="resume-skill-name">' + esc(s.name) + '</h4>' +
                '<span class="chip ' + chipLevelClass(s.level) + '">' + esc(s.level) + '</span>' +
              '</div>' +
              (s.goal ? '<p class="resume-skill-goal"><span class="resume-label">학습 목표</span>' + esc(s.goal) + '</p>' : '') +
            '</div>';
        }).join('') + '</div>'
      : '<p class="resume-empty">등록된 역량이 없습니다.</p>';

    const projectsHtml = state.projects.length
      ? state.projects.map(function (pr) {
          return '' +
            '<article class="resume-item">' +
              '<div class="resume-item-head">' +
                '<h4 class="resume-item-title">' + esc(pr.title) + '</h4>' +
                (pr.period ? '<span class="resume-period">' + esc(pr.period) + '</span>' : '') +
              '</div>' +
              (pr.role ? '<p class="resume-item-role"><span class="resume-label">역할</span>' + esc(pr.role) + '</p>' : '') +
              (pr.achievement ? '<p class="resume-item-desc">' + esc(pr.achievement) + '</p>' : '') +
            '</article>';
        }).join('')
      : '<p class="resume-empty">등록된 프로젝트·활동이 없습니다.</p>';

    const certsHtml = state.certificates.length
      ? '<ul class="resume-cert-list">' + state.certificates.map(function (c) {
          return '' +
            '<li class="resume-cert-row">' +
              '<span class="resume-cert-name">' + esc(c.name) + '</span>' +
              '<span class="chip ' + chipCertClass(c.status) + '">' + esc(c.status) + '</span>' +
              '<span class="resume-cert-date">' + (c.acquiredDate ? '취득일 ' + esc(formatDate(c.acquiredDate)) : '<span class="resume-muted">취득일 —</span>') + '</span>' +
            '</li>';
        }).join('') + '</ul>'
      : '<p class="resume-empty">등록된 자격증이 없습니다.</p>';

    const todoSummaryHtml = '' +
      '<div class="resume-todo-summary">' +
        '<p class="resume-todo-rate"><strong>' + stats.rate + '%</strong> 완료 <span class="resume-muted">(' + stats.done + ' / ' + stats.total + ')</span></p>' +
        '<div class="progress" role="progressbar" aria-label="취업 준비 완료율" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + stats.rate + '">' +
          '<span class="progress-fill" style="width:' + stats.rate + '%"></span>' +
        '</div>' +
      '</div>';

    const todosHtml = state.todos.length
      ? '<ul class="resume-todo-list">' + state.todos.map(function (t) {
          return '' +
            '<li class="resume-todo' + (t.done ? ' is-done' : '') + '">' +
              '<span class="resume-todo-mark" aria-hidden="true">' + (t.done ? '✓' : '○') + '</span>' +
              '<span class="resume-todo-text">' + esc(t.title) + '</span>' +
              '<span class="resume-todo-status">' + (t.done ? '완료' : '예정') + '</span>' +
              (t.dueDate ? '<span class="resume-todo-due">' + esc(formatDate(t.dueDate)) + '</span>' : '') +
            '</li>';
        }).join('') + '</ul>'
      : '<p class="resume-empty">등록된 취업 준비 항목이 없습니다.</p>';

    root.innerHTML = '' +
      '<header class="resume-head">' +
        '<div class="resume-head-top">' +
          '<p class="resume-kicker">CAREER PORTFOLIO</p>' +
          '<p class="resume-updated">' + today + ' 기준</p>' +
        '</div>' +
        '<h2 class="resume-name">' + nameHtml + '</h2>' +
        '<p class="resume-role">' + roleHtml + '</p>' +
        '<p class="resume-intro">' + introHtml + '</p>' +
      '</header>' +
      '<section class="resume-section" aria-labelledby="resume-sec-skills">' +
        '<h3 class="resume-section-title" id="resume-sec-skills"><span class="resume-section-num">01</span>역량</h3>' +
        skillsHtml +
      '</section>' +
      '<section class="resume-section" aria-labelledby="resume-sec-projects">' +
        '<h3 class="resume-section-title" id="resume-sec-projects"><span class="resume-section-num">02</span>프로젝트·활동</h3>' +
        projectsHtml +
      '</section>' +
      '<section class="resume-section" aria-labelledby="resume-sec-certs">' +
        '<h3 class="resume-section-title" id="resume-sec-certs"><span class="resume-section-num">03</span>자격증</h3>' +
        certsHtml +
      '</section>' +
      '<section class="resume-section" aria-labelledby="resume-sec-todos">' +
        '<h3 class="resume-section-title" id="resume-sec-todos"><span class="resume-section-num">04</span>취업 준비</h3>' +
        todoSummaryHtml +
        todosHtml +
      '</section>';
  }

  function renderAll() {
    renderDashboard();
    renderSkills();
    renderProjects();
    renderCertificates();
    renderTodos();
    renderPreview();
  }

  /* ---------- 폼 모드 / 에러 표시 ---------- */
  function setFormMode(kind, isEditing) {
    const text = FORM_TEXT[kind];
    $(kind + '-form-title').textContent = isEditing ? text.edit : text.add;
    $(kind + '-submit').textContent = isEditing ? text.editBtn : text.addBtn;
    $(kind + '-cancel').hidden = !isEditing;
    $(kind + '-edit-chip').hidden = !isEditing;
    $(kind + '-form').classList.toggle('is-editing', isEditing);
  }

  function clearErrorFor(kind) {
    const err = $(kind + '-error');
    if (err) {
      err.textContent = '';
      err.hidden = true;
    }
    const form = $(kind + '-form');
    if (form) {
      const invalidFields = form.querySelectorAll('[aria-invalid="true"]');
      Array.prototype.forEach.call(invalidFields, function (el) {
        el.removeAttribute('aria-invalid');
      });
    }
  }

  function showError(kind, message, input) {
    const err = $(kind + '-error');
    if (err) {
      err.textContent = message;
      err.hidden = false;
    }
    if (input) {
      input.setAttribute('aria-invalid', 'true');
      input.focus();
    }
  }

  function syncCertDateState() {
    const status = $('cert-status').value;
    const dateInput = $('cert-date');
    const hint = $('cert-date-hint');
    const enabled = status === '취득 완료';
    dateInput.disabled = !enabled;
    if (!enabled) dateInput.value = '';
    hint.textContent = enabled
      ? '취득한 날짜를 입력해 주세요. 아직 모르면 비워 두어도 됩니다.'
      : '상태를 ‘취득 완료’로 바꾸면 날짜를 입력할 수 있어요.';
  }

  function resetFormFor(kind) {
    const form = $(kind + '-form');
    if (form) form.reset();
    setFormMode(kind, false);
    clearErrorFor(kind);
    if (kind === 'cert') syncCertDateState();
    if (kind === 'project') autoGrow($('project-achievement'));
  }

  /* ---------- 편집 / 취소 / 삭제 ---------- */
  function startEdit(kind, id) {
    const item = findItem(kind, id);
    if (!item) return;
    clearErrorFor(kind);

    if (kind === 'skill') {
      $('skill-name').value = item.name;
      $('skill-level').value = SKILL_LEVELS.indexOf(item.level) !== -1 ? item.level : '입문';
      $('skill-goal').value = item.goal;
    } else if (kind === 'project') {
      $('project-title').value = item.title;
      $('project-period').value = item.period;
      $('project-role').value = item.role;
      $('project-achievement').value = item.achievement;
      autoGrow($('project-achievement'));
    } else if (kind === 'cert') {
      $('cert-name').value = item.name;
      $('cert-status').value = item.status;
      syncCertDateState();
      if (item.status === '취득 완료') $('cert-date').value = item.acquiredDate || '';
    } else if (kind === 'todo') {
      $('todo-title').value = item.title;
      $('todo-due').value = item.dueDate || '';
    }

    ui.editing[kind] = id;
    setFormMode(kind, true);
    renderAll();

    const form = $(kind + '-form');
    try {
      form.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch (err) {
      form.scrollIntoView();
    }
    const firstField = form.querySelector('input:not([type="checkbox"]):not(:disabled), select:not(:disabled), textarea');
    if (firstField) {
      try {
        firstField.focus({ preventScroll: true });
      } catch (err2) {
        firstField.focus();
      }
    }
  }

  function cancelEdit(kind) {
    ui.editing[kind] = null;
    resetFormFor(kind);
    renderAll();
  }

  function deleteItem(kind, id) {
    const item = findItem(kind, id);
    if (!item) return;
    const cfg = ENTITIES[kind];
    const label = cfg.nameOf(item) || '';
    const ok = window.confirm('‘' + label + '’ ' + cfg.label + '을 삭제할까요?\n삭제한 내용은 되돌릴 수 없습니다.');
    if (!ok) return;

    state[cfg.key] = state[cfg.key].filter(function (x) { return x.id !== id; });
    if (ui.editing[kind] === id) {
      ui.editing[kind] = null;
      resetFormFor(kind);
    }
    commit(cfg.label + '을 삭제했습니다.');
  }

  /* ---------- 프로필 폼 ---------- */
  function updateIntroCount() {
    $('profile-intro-count').textContent = $('profile-intro').value.length + ' / 500자';
  }

  function fillProfileForm() {
    const p = state.profile;
    $('profile-name').value = p.name || '';
    $('profile-role').value = p.targetRole || '';
    $('profile-intro').value = p.intro || '';
    updateIntroCount();
    autoGrow($('profile-intro'));
    clearErrorFor('profile');
  }

  function bindProfileForm() {
    $('profile-intro').addEventListener('input', function () {
      updateIntroCount();
      autoGrow($('profile-intro'));
    });
    window.addEventListener('resize', function () {
      ['profile-intro', 'project-achievement'].forEach(function (id) {
        const el = $(id);
        if (el && el.offsetParent !== null) autoGrow(el);
      });
    });

    $('profile-form').addEventListener('submit', function (e) {
      e.preventDefault();
      clearErrorFor('profile');

      const nameInput = $('profile-name');
      const roleInput = $('profile-role');
      const introInput = $('profile-intro');
      const name = nameInput.value.trim();
      const targetRole = roleInput.value.trim();
      const intro = introInput.value.trim();

      if (!name) {
        showError('profile', '이름을 입력해 주세요.', nameInput);
        return;
      }
      if (!targetRole) {
        showError('profile', '관심 직무를 입력해 주세요. 예: AI 서비스 기획 · 데이터 분석', roleInput);
        return;
      }

      state.profile = {
        name: name.slice(0, 30),
        targetRole: targetRole.slice(0, 60),
        intro: intro.slice(0, 500)
      };
      nameInput.value = state.profile.name;
      roleInput.value = state.profile.targetRole;
      introInput.value = state.profile.intro;
      updateIntroCount();
      autoGrow(introInput);
      commit('프로필을 저장했습니다.');
    });
  }

  /* ---------- 역량 폼 ---------- */
  function bindSkillForm() {
    $('skill-form').addEventListener('submit', function (e) {
      e.preventDefault();
      clearErrorFor('skill');

      const nameInput = $('skill-name');
      const name = nameInput.value.trim();
      if (!name) {
        showError('skill', '역량명을 입력해 주세요.', nameInput);
        return;
      }
      const duplicated = state.skills.some(function (s) {
        return s.id !== ui.editing.skill && s.name.toLowerCase() === name.toLowerCase();
      });
      if (duplicated) {
        showError('skill', '‘' + name + '’ 역량이 이미 등록되어 있습니다. 기존 항목을 수정해 주세요.', nameInput);
        return;
      }

      const levelValue = $('skill-level').value;
      const payload = {
        name: name.slice(0, 40),
        level: SKILL_LEVELS.indexOf(levelValue) !== -1 ? levelValue : '입문',
        goal: $('skill-goal').value.trim().slice(0, 120)
      };

      if (ui.editing.skill) {
        const target = findItem('skill', ui.editing.skill);
        if (target) {
          target.name = payload.name;
          target.level = payload.level;
          target.goal = payload.goal;
        }
        ui.editing.skill = null;
        resetFormFor('skill');
        commit('역량을 수정했습니다.');
      } else {
        state.skills.push({ id: uid(), name: payload.name, level: payload.level, goal: payload.goal });
        resetFormFor('skill');
        commit('역량을 추가했습니다.');
      }
    });
  }

  /* ---------- 프로젝트·활동 폼 ---------- */
  function bindProjectForm() {
    $('project-achievement').addEventListener('input', function () {
      autoGrow($('project-achievement'));
    });

    $('project-form').addEventListener('submit', function (e) {
      e.preventDefault();
      clearErrorFor('project');

      const titleInput = $('project-title');
      const achievementInput = $('project-achievement');
      const title = titleInput.value.trim();
      const achievement = achievementInput.value.trim();

      if (!title) {
        showError('project', '제목을 입력해 주세요.', titleInput);
        return;
      }
      if (!achievement) {
        showError('project', '성과를 입력해 주세요. 무엇을 했고 어떤 결과가 있었는지 적어 보세요.', achievementInput);
        return;
      }

      const payload = {
        title: title.slice(0, 80),
        period: $('project-period').value.trim().slice(0, 40),
        role: $('project-role').value.trim().slice(0, 60),
        achievement: achievement.slice(0, 500)
      };

      if (ui.editing.project) {
        const target = findItem('project', ui.editing.project);
        if (target) {
          target.title = payload.title;
          target.period = payload.period;
          target.role = payload.role;
          target.achievement = payload.achievement;
        }
        ui.editing.project = null;
        resetFormFor('project');
        commit('프로젝트·활동을 수정했습니다.');
      } else {
        state.projects.push({ id: uid(), title: payload.title, period: payload.period, role: payload.role, achievement: payload.achievement });
        resetFormFor('project');
        commit('프로젝트·활동을 추가했습니다.');
      }
    });
  }

  /* ---------- 자격증 폼 ---------- */
  function bindCertForm() {
    $('cert-status').addEventListener('change', syncCertDateState);

    $('cert-form').addEventListener('submit', function (e) {
      e.preventDefault();
      clearErrorFor('cert');

      const nameInput = $('cert-name');
      const name = nameInput.value.trim();
      if (!name) {
        showError('cert', '자격증 명칭을 입력해 주세요.', nameInput);
        return;
      }
      const duplicated = state.certificates.some(function (c) {
        return c.id !== ui.editing.cert && c.name.toLowerCase() === name.toLowerCase();
      });
      if (duplicated) {
        showError('cert', '‘' + name + '’ 자격증이 이미 등록되어 있습니다. 기존 항목을 수정해 주세요.', nameInput);
        return;
      }

      const statusValue = $('cert-status').value;
      const status = CERT_STATUSES.indexOf(statusValue) !== -1 ? statusValue : '준비 중';
      const dateInput = $('cert-date');
      const acquiredDate = (status === '취득 완료' && isDateString(dateInput.value)) ? dateInput.value : '';

      if (status === '취득 완료' && acquiredDate && acquiredDate > getTodayStr()) {
        showError('cert', '취득일은 오늘 날짜보다 뒤로 설정할 수 없습니다. 아직 취득 전이라면 상태를 ‘응시 예정’이나 ‘준비 중’으로 바꿔 주세요.', dateInput);
        return;
      }

      const payload = { name: name.slice(0, 60), status: status, acquiredDate: acquiredDate };

      if (ui.editing.cert) {
        const target = findItem('cert', ui.editing.cert);
        if (target) {
          target.name = payload.name;
          target.status = payload.status;
          target.acquiredDate = payload.acquiredDate;
        }
        ui.editing.cert = null;
        resetFormFor('cert');
        commit('자격증을 수정했습니다.');
      } else {
        state.certificates.push({ id: uid(), name: payload.name, status: payload.status, acquiredDate: payload.acquiredDate });
        resetFormFor('cert');
        commit('자격증을 추가했습니다.');
      }
    });
  }

  /* ---------- 취업 준비 폼 ---------- */
  function bindTodoForm() {
    $('todo-form').addEventListener('submit', function (e) {
      e.preventDefault();
      clearErrorFor('todo');

      const titleInput = $('todo-title');
      const title = titleInput.value.trim();
      if (!title) {
        showError('todo', '할 일을 입력해 주세요.', titleInput);
        return;
      }
      const dueValue = $('todo-due').value;
      const dueDate = isDateString(dueValue) ? dueValue : '';

      if (ui.editing.todo) {
        const target = findItem('todo', ui.editing.todo);
        if (target) {
          target.title = title.slice(0, 80);
          target.dueDate = dueDate;
        }
        ui.editing.todo = null;
        resetFormFor('todo');
        commit('할 일을 수정했습니다.');
      } else {
        state.todos.push({ id: uid(), title: title.slice(0, 80), dueDate: dueDate, done: false });
        resetFormFor('todo');
        commit('할 일을 추가했습니다.');
      }
    });

    $('todo-list').addEventListener('change', function (e) {
      const cb = e.target.closest('.todo-checkbox');
      if (!cb) return;
      const item = findItem('todo', cb.dataset.id);
      if (!item) return;
      item.done = cb.checked;
      commit(item.done ? '완료로 표시했습니다.' : '완료를 취소했습니다.');
    });
  }

  /* ---------- 탭 전환 ---------- */
  function setView(view, opts) {
    if (VIEWS.indexOf(view) === -1) view = 'profile';
    ui.view = view;

    VIEWS.forEach(function (v) {
      const panel = $('view-' + v);
      const tab = $('tab-' + v);
      const active = v === view;
      panel.hidden = !active;
      tab.setAttribute('aria-selected', active ? 'true' : 'false');
      tab.tabIndex = active ? 0 : -1;
    });
    document.body.classList.toggle('is-preview', view === 'preview');

    // 숨겨져 있던 화면이 보이게 되면 textarea 높이를 다시 맞춘다
    if (view === 'profile') autoGrow($('profile-intro'));
    if (view === 'projects') autoGrow($('project-achievement'));

    if (!opts || !opts.silentScroll) {
      const tabs = $('tabs');
      if (tabs) {
        const top = tabs.getBoundingClientRect().top + window.scrollY - 8;
        if (top >= 0 && window.scrollY > top) {
          window.scrollTo(0, Math.max(0, top));
        }
      }
    }
  }

  function bindTabs() {
    $('tabs').addEventListener('keydown', function (e) {
      const tab = e.target.closest('.tab');
      if (!tab) return;
      const current = VIEWS.indexOf(tab.dataset.view);
      let next = null;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (current + 1) % VIEWS.length;
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = (current - 1 + VIEWS.length) % VIEWS.length;
      else if (e.key === 'Home') next = 0;
      else if (e.key === 'End') next = VIEWS.length - 1;
      if (next === null) return;
      e.preventDefault();
      const nextTab = $('tab-' + VIEWS[next]);
      if (nextTab) {
        nextTab.focus();
        setView(VIEWS[next]);
      }
    });
  }

  /* ---------- 클릭 위임(탭 · 수정 · 삭제 · 이동) ---------- */
  function bindDelegation() {
    document.addEventListener('click', function (e) {
      const target = e.target && e.target.nodeType === 1 ? e.target : null;
      if (!target) return;

      const tabBtn = target.closest('.tab');
      if (tabBtn) {
        setView(tabBtn.dataset.view);
        return;
      }

      const actionBtn = target.closest('[data-action]');
      if (actionBtn) {
        const action = actionBtn.dataset.action;
        const id = actionBtn.dataset.id;
        switch (action) {
          case 'edit-skill': startEdit('skill', id); break;
          case 'delete-skill': deleteItem('skill', id); break;
          case 'edit-project': startEdit('project', id); break;
          case 'delete-project': deleteItem('project', id); break;
          case 'edit-cert': startEdit('cert', id); break;
          case 'delete-cert': deleteItem('cert', id); break;
          case 'edit-todo': startEdit('todo', id); break;
          case 'delete-todo': deleteItem('todo', id); break;
          default: break;
        }
        return;
      }

      const gotoBtn = target.closest('[data-goto]');
      if (gotoBtn) {
        setView(gotoBtn.dataset.goto);
      }
    });

    ['skill', 'project', 'cert', 'todo'].forEach(function (kind) {
      const cancelBtn = $(kind + '-cancel');
      if (cancelBtn) {
        cancelBtn.addEventListener('click', function () {
          cancelEdit(kind);
        });
      }
    });
  }

  /* ---------- 검색 / 필터 ---------- */
  function bindSearch() {
    $('project-search').addEventListener('input', function (e) {
      ui.search.project = e.target.value;
      renderProjects();
    });
    $('cert-search').addEventListener('input', function (e) {
      ui.search.cert = e.target.value;
      renderCertificates();
    });
    $('cert-status-filter').addEventListener('change', function (e) {
      ui.search.certStatus = e.target.value;
      renderCertificates();
    });
  }

  /* ---------- 초기화 · 인쇄 ---------- */
  function bindResetAndPrint() {
    $('btn-reset').addEventListener('click', function () {
      const ok = window.confirm('가상 데이터로 초기화할까요?\n프로필·역량·프로젝트·자격증·취업 준비 항목이 모두 처음 예시 데이터로 바뀝니다. 되돌릴 수 없습니다.');
      if (!ok) return;

      state = clone(SEED_DATA);
      ui.editing = { skill: null, project: null, cert: null, todo: null };
      ui.search = { project: '', cert: '', certStatus: '전체' };

      ['skill', 'project', 'cert', 'todo'].forEach(function (kind) {
        resetFormFor(kind);
      });
      $('project-search').value = '';
      $('cert-search').value = '';
      $('cert-status-filter').value = '전체';
      fillProfileForm();
      commit('가상 데이터로 초기화했습니다.');
    });

    $('btn-print').addEventListener('click', function () {
      window.print();
    });
  }

  /* ---------- 시작 ---------- */
  function init() {
    const stored = readStoredState();
    if (stored) {
      state = stored;
      loadedFromStorage = true;
    } else {
      state = clone(SEED_DATA);
      loadedFromStorage = false;
    }

    bindProfileForm();
    bindSkillForm();
    bindProjectForm();
    bindCertForm();
    bindTodoForm();
    bindDelegation();
    bindTabs();
    bindSearch();
    bindResetAndPrint();

    fillProfileForm();
    ['skill', 'project', 'cert', 'todo'].forEach(function (kind) {
      setFormMode(kind, false);
    });
    syncCertDateState();
    renderAll();
    setView('profile', { silentScroll: true });

    if (storageOk) {
      if (loadedFromStorage) {
        setSavedStatus('불러옴');
      } else {
        saveState(); // 첫 방문: 가상 데이터를 저장해 다음 방문에도 유지
      }
    } else {
      setSavedStatus();
      showToast('브라우저 저장 공간을 사용할 수 없어 이번 방문 동안만 데이터가 유지됩니다.');
    }
  }

  init();
})();
