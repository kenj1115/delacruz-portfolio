/* Moon drag effect on hero */
(function () {
  var hero = document.getElementById('hero');
  if (!hero) return;
  var casts = [].slice.call(document.querySelectorAll('[data-cast]'));
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var mx = null;
  var my = null;
  var raf = 0;

  function cast() {
    raf = 0;
    var hr = hero.getBoundingClientRect();
    if (mx === null) {
      mx = hr.width * 0.76;
      my = hr.height * 0.18;
    }
    hero.style.setProperty('--mx', mx + 'px');
    hero.style.setProperty('--my', my + 'px');
    casts.forEach(function (el) {
      var r = el.getBoundingClientRect();
      var cx = r.left - hr.left + r.width / 2;
      var cy = r.top - hr.top + r.height / 2;
      var dx = cx - mx;
      var dy = cy - my;
      var d = Math.sqrt(dx * dx + dy * dy) || 1;
      var ux = dx / d;
      var uy = dy / d;
      var len = Math.max(8, Math.min(26, d / 16));
      var n = 14;
      var s = [];
      var isPhoto = el.classList.contains('photo');
      for (var i = 1; i <= n; i++) {
        var k = (len * i) / n;
        s.push(
          isPhoto
            ? ux * k + 'px ' + uy * k + 'px 0 rgba(110,110,110,' + 1 + ')'
            : ux * k + 'px ' + uy * k + 'px 0 rgba(110,110,110,' + 1 + ')'
        );
      }
      if (isPhoto) {
        el.style.boxShadow = s.join(',');
      } else {
        el.style.textShadow = s.join(',');
      }
    });
  }

  function move(e) {
    var p = e.touches ? e.touches[0] : e;
    var hr = hero.getBoundingClientRect();
    mx = p.clientX - hr.left;
    my = p.clientY - hr.top;
    if (!raf) {
      raf = requestAnimationFrame(cast);
    }
  }

  if (!reduce) {
    hero.addEventListener('pointermove', move);
    hero.addEventListener('pointerdown', move);
  }
  window.addEventListener('resize', function () {
    if (!raf) {
      raf = requestAnimationFrame(cast);
    }
  });
  cast();
})();

/* Hash-based page routing */
(function () {
  function route() {
    var h = location.hash.slice(1);
    var pp = h === 'projects';
    document.body.classList.toggle('pp', pp);
    document.title = pp
      ? 'Projects | Kenji Dela Cruz'
      : 'Kenji Dela Cruz | Developer & Designer';
    window.dispatchEvent(new Event('resize'));
    var el = !pp && h && document.getElementById(h);
    if (el) {
      el.scrollIntoView();
    } else {
      window.scrollTo(0, 0);
    }
  }
  window.addEventListener('hashchange', route);
  route();
})();

/* Contact form submit — posts to backend API */
(function () {
  var form = document.getElementById('cform');
  var note = document.getElementById('cnote');

  if (!form || !note) return;

  form.addEventListener('submit', async function (e) {
    e.preventDefault();
    var fd = new FormData(form);
    var data = {
      name: fd.get('name'),
      email: fd.get('email'),
      subject: fd.get('subject') || 'Portfolio inquiry',
      message: fd.get('message'),
    };

    note.textContent = 'Sending…';

    try {
      var res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (res.ok) {
        note.textContent = "Message sent! I'll get back to you soon.";
        form.reset();
      } else {
        throw new Error('Submission failed');
      }
    } catch (err) {
      note.textContent =
        'Could not send. Email kenjidelacruz095@gmail.com directly.';
      console.error(err);
    }
  });
})();
