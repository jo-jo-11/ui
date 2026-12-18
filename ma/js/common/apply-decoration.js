/* 四頁共用的應徵區色片，座標沿用 1440 × 433 的 Figma 裝飾層。 */
(function()
{
    'use strict';

    const decoration = document.querySelector('.apply-decoration');
    if (!decoration) return;

    const shapes = [
        // x%、y%、原始寬高、底色、頂點。
        [40.6392, 0, 108.406, 18.2573, '#2EB2A4', '108.406,4.9541 85.3685,18.2573 0,0'],
        [60.9108, 5.5988, 31.876, 49.101, '#F9ECB7', '31.876,49.101 0,31.4661 13.3442,0'],
        [87.7132, 89.6145, 49.8532, 24.0349, '#F9ECB7', '44.0995,24.0349 0,3.14976 49.8532,0'],
        [9.4744, 11.2686, 57.4669, 17.4274, '#2EB2A4', '57.4669,15.6481 0,17.4274 42.2857,0'],
        [52.4314, 87.2718, 33.5858, 22.1614, '#C6E8E2', '33.5858,2.47076 0,22.1614 0.173189,0'],
        [71.0926, 85.0751, 56.9955, 26.2439, '#82CFC2', '56.9955,26.2439 0,21.6526 14.2879,0'],
        [95.2871, 11.334, 70.7185, 21.3441, '#82CFC2', '70.7185,21.3441 0,17.61 17.728,0'],
        [79.7309, 0, 81.4768, 57.5066, '#F9ECB7', '81.4768,57.5066 0,34.9667 54.8695,0'],
        [21.278, 75.0296, 51.6347, 53.0085, '#8BCFC4', '51.6347,35.1968 0,53.0085 11.6407,0'],
        [95.0178, 31.1347, 95.7204, 45.6557, '#2EB2A4', '77.6276,17.1822 95.7204,45.6557 0,0'],
        [87.7132, 63.3548, 33.9325, 15.7676, '#C6E8E2', '33.9325,9.23551 4.47118,15.7676 0,0'],
        [43.9312, 32.9553, 33.9325, 15.7676, '#8BCFC4', '33.9325,9.23551 4.47118,15.7676 0,0'],
        [-3.4012, 31.1346, 97.9557, 115.417, '#F9ECB7', '30.3196,115.417 0,57.5092 97.9557,0'],
        [8.7102, 81.1506, 22.0093, 16.9936, '#C6E8E2', '22.0093,15.4784 0,16.9936 1.34021,0'],
        [29.0152, 6.4744, 45.4748, 30.5854, '#C6E8E2', '45.4748,23.6931 0,30.5854 33.2334,0'],
    ];
    const mobilePieces = new Set([0, 2, 3, 5, 7, 8]);
    const rightEntrance = new Set([1, 2, 4, 5, 6, 7, 9, 10]);
    const svgNS = 'http://www.w3.org/2000/svg';

    function svgElement(tag, attributes)
    {
        const element = document.createElementNS(svgNS, tag);
        for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, value);
        return element;
    }

    const pieces = shapes.map(([x, y, width, height, fill, points], index) =>
    {
        const piece = document.createElement('span');
        piece.className = 'apply-piece';
        if (mobilePieces.has(index)) piece.classList.add('apply-piece-mobile');
        if (y === 0) piece.classList.add('apply-piece--top');

        const direction = index % 2 ? 1 : -1;
        const entrance = rightEntrance.has(index) ? 1 : -1;
        const styles = {
            '--x': `${x}%`,
            '--y': `${y}%`,
            '--drift-x': `${direction * (2 + index % 3) * 2.5}px`,
            '--drift-y': `${(3 + index % 4) * 3}px`,
            '--float-turn': `${-direction * 4}deg`,
            '--period': `${(7 + index % 6) * .8}s`,
            '--phase': `-${1 + index % 8}s`,
            '--flight-start': `${entrance * 65}vw`,
            '--flight-turn': `${entrance * 22}deg`,
            '--flight-delay': `${index % 3 * 180}ms`
        };
        if (index === 6) styles['--angle'] = '104.0809deg';
        for (const [name, value] of Object.entries(styles)) piece.style.setProperty(name, value);

        const svg = svgElement('svg', { width, height, viewBox: `0 0 ${width} ${height}`, focusable: 'false' });
        const gradientId = `apply-piece-light-${index}`;
        const gradient = svgElement('linearGradient', { id: gradientId, x1: '0%', y1: '0%', x2: '100%', y2: '74%' });
        gradient.append(
            svgElement('stop', { offset: '0%', 'stop-color': '#ecfcff', 'stop-opacity': 0 }),
            svgElement('stop', { offset: '38%', 'stop-color': '#f5feff', 'stop-opacity': .84 }),
            svgElement('stop', { offset: '77%', 'stop-color': '#f5feff', 'stop-opacity': 0 })
        );
        const definitions = svgElement('defs', {});
        definitions.append(gradient);
        svg.append(
            definitions,
            svgElement('polygon', { points, fill }),
            svgElement('polygon', { points, fill: `url(#${gradientId})`, class: 'apply-piece-shine' })
        );
        piece.append(svg);
        return piece;
    });
    decoration.append(...pieces);

    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    decoration.classList.add('has-piece-entrance');

    const visible = new Set();
    const observer = new IntersectionObserver(entries =>
    {
        for (const { target, isIntersecting } of entries)
        {
            if (isIntersecting) visible.add(target);
            else visible.delete(target);
        }
        decoration.classList.toggle('pieces-arrived', visible.size > 0);
        syncAmbient();
    });
    const learningControls = document.querySelector('#learning .carousel-controls');
    if (learningControls) observer.observe(learningControls);
    observer.observe(decoration);

    let frame = 0;
    let pointerX, pointerY;
    function resetPointer()
    {
        cancelAnimationFrame(frame);
        frame = 0;
        for (const piece of pieces)
        {
            piece.style.removeProperty('--near-x');
            piece.style.removeProperty('--near-y');
            piece.style.removeProperty('--near-light');
        }
    }

    function syncAmbient()
    {
        const active = visible.has(decoration) && !document.hidden;
        decoration.classList.toggle('is-ambient-visible', active);
        if (!active) resetPointer();
    }

    addEventListener('pointermove', event =>
    {
        if (event.pointerType !== 'mouse' || reduced.matches ||
            !decoration.classList.contains('is-ambient-visible')) return;
        pointerX = event.clientX;
        pointerY = event.clientY;
        if (frame) return;

        frame = requestAnimationFrame(() =>
        {
            frame = 0;
            const bounds = decoration.getBoundingClientRect();
            if (pointerY < bounds.top || pointerY > bounds.bottom)
            {
                resetPointer();
                return;
            }

            const offsets = pieces.map(piece =>
            {
                const x = bounds.left + piece.offsetLeft + piece.offsetWidth / 2 - pointerX;
                const y = bounds.top + piece.offsetTop + piece.offsetHeight / 2 - pointerY;
                const proximity = Math.max(0, 1 - Math.hypot(x, y) / 155);
                return { x, y, proximity };
            });
            pieces.forEach((piece, index) =>
            {
                const { x, y, proximity } = offsets[index];
                piece.style.setProperty('--near-x', `${x * proximity * .12}px`);
                piece.style.setProperty('--near-y', `${y * proximity * .12}px`);
                piece.style.setProperty('--near-light', proximity.toFixed(3));
            });
        });
    }, { passive: true });

    document.documentElement.addEventListener('pointerleave', resetPointer);
    document.addEventListener('visibilitychange', syncAmbient);
    reduced.addEventListener('change', resetPointer);
})();
