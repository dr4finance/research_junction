// How We Collaborate: drives the 12-step scroll story in #how-it-works (styles in journey.css).
(function () {
    var root = document.getElementById('how-it-works');
    if (!root || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return; // static list stays
    root.classList.add('jr-on');

    var track = root.querySelector('.jr-track');
    var scenes = [].slice.call(root.querySelectorAll('.jr-scene'));
    var rail = [].slice.call(root.querySelectorAll('.jr-rail button'));
    var label = root.querySelector('.jr-mobile-label');
    var names = rail.map(function (b) { return b.lastChild.textContent.trim(); });
    var glows = [[30, 20], [70, 30], [40, 70], [60, 40], [25, 60], [75, 20], [50, 80], [30, 30], [70, 70], [40, 20], [65, 55], [50, 40]];
    var N = scenes.length, last = -1, ticking = false;
    var clamp = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };

    function frame() {
        ticking = false;
        var r = track.getBoundingClientRect();
        var span = track.offsetHeight - window.innerHeight;
        var t = clamp(-r.top / span);
        var pos = Math.min(t * N, N - 0.0001);          // 0..12 across the whole track
        var now = Math.floor(pos);
        root.style.setProperty('--t', t.toFixed(4));

        scenes.forEach(function (s, i) {
            var d = pos - (i + 0.5);                       // -0.5..0.5 while this scene is on screen
            var o = clamp(1 - (Math.abs(d) - 0.32) / 0.18);
            var p = clamp((pos - i) / 0.8);                 // in-scene progress, done just before the cut
            s.style.setProperty('--d', d.toFixed(3));
            s.style.setProperty('--o', o.toFixed(3));
            s.style.setProperty('--p', p.toFixed(3));
            s.classList.toggle('is-vis', o > 0);
            s.classList.toggle('is-now', i === now);
            if (o > 0 || i === last) {
                s.querySelectorAll('[data-at]').forEach(function (el) { el.classList.toggle('is-on', p >= +el.dataset.at); });
                s.querySelectorAll('[data-count]').forEach(function (el) {
                    var a = +el.dataset.from, b = +el.dataset.to;
                    el.textContent = Math.round(+el.dataset.count * clamp((p - a) / (b - a))).toLocaleString('en-US');
                });
            }
        });

        if (now !== last) {
            rail.forEach(function (b, i) {
                b.classList.toggle('is-now', i === now);
                b.classList.toggle('is-done', i < now);
                if (i === now) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
            });
            if (label) label.textContent = 'Step ' + (now + 1) + ' of ' + N + ' · ' + names[now];
            root.style.setProperty('--gx', glows[now][0] + '%');
            root.style.setProperty('--gy', glows[now][1] + '%');
            last = now;
        }
    }

    function request() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }

    rail.forEach(function (b) {
        b.addEventListener('click', function () {
            var span = track.offsetHeight - window.innerHeight;
            var top = track.getBoundingClientRect().top + window.scrollY;
            window.scrollTo({ top: top + span * (+b.dataset.go + 0.55) / N, behavior: 'smooth' });
        });
    });
    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', request);
    frame();
})();
