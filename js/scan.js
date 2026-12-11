/* Fast to scan: Projects and Gallery become tabs (one group visible), case studies hide the long build list under "Read how I built it".
   Progressive: without JavaScript the full page still shows everything. */
(function () {
  'use strict';

  function tabify(section, groupSel, titleSel, label) {
    var root = document.querySelector(section);
    if (!root) return;
    var groups = Array.prototype.slice.call(root.querySelectorAll(groupSel));
    if (groups.length < 2) return;
    var bar = document.createElement('div');
    bar.className = 'tabs';
    bar.setAttribute('role', 'tablist');
    bar.setAttribute('aria-label', label);
    groups[0].parentNode.insertBefore(bar, groups[0]);
    groups.forEach(function (g, i) {
      var title = g.querySelector(titleSel);
      var name = title ? title.textContent.trim() : 'Group ' + (i + 1);
      var count = g.querySelectorAll('.card, .shot').length;
      var id = (section.slice(1) + '-tab-' + i);
      g.id = g.id || id + '-panel';
      g.setAttribute('role', 'tabpanel');
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'tabs__btn';
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-controls', g.id);
      b.innerHTML = '<span></span>' + (count ? '<em>' + count + '</em>' : '');
      b.firstChild.textContent = name;
      b.addEventListener('click', function () { show(i, true); });
      bar.appendChild(b);
    });
    function show(n, focus) {
      groups.forEach(function (g, i) { g.hidden = i !== n; });
      Array.prototype.forEach.call(bar.children, function (b, i) {
        b.setAttribute('aria-selected', String(i === n));
        b.tabIndex = i === n ? 0 : -1;
        if (i === n && focus) b.focus({ preventScroll: true });
      });
    }
    bar.addEventListener('keydown', function (e) {
      var cur = Array.prototype.indexOf.call(bar.children, document.activeElement);
      if (cur < 0) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); show((cur + 1) % groups.length, true); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); show((cur - 1 + groups.length) % groups.length, true); }
    });
    show(0, false);
  }

  // Case studies: keep problem, stack and outcome visible; the long contribution list goes under a toggle.
  document.querySelectorAll('#work .case').forEach(function (c) {
    var list = c.querySelector('.case__list');
    if (!list) return;
    var label = list.previousElementSibling;
    var more = document.createElement('details');
    more.className = 'case__more';
    more.innerHTML = '<summary>Read how I built it</summary>';
    list.parentNode.insertBefore(more, label && label.classList.contains('case__label') ? label : list);
    if (label && label.classList.contains('case__label')) more.appendChild(label);
    more.appendChild(list);
  });

  // Show the first 4 case studies; the rest open with one button.
  (function () {
    var cases = Array.prototype.slice.call(document.querySelectorAll('#work .case'));
    var FIRST = 4;
    if (cases.length <= FIRST) return;
    cases.slice(FIRST).forEach(function (c) { c.hidden = true; });
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn btn--ghost work__more';
    btn.textContent = 'Show all ' + cases.length + ' case studies';
    cases[cases.length - 1].parentNode.insertBefore(btn, cases[cases.length - 1].nextSibling);
    btn.addEventListener('click', function () {
      cases.forEach(function (c) { c.hidden = false; });
      btn.remove();
      cases[FIRST].scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  })();

  tabify('#projects', '.cluster', '.cluster__title', 'Project groups');
  tabify('#gallery', '.proj-gallery', '.cluster__title', 'Apps');
})();
