() => {
  const W = window.__W || document.documentElement.clientWidth;
  const out = [];
  if (document.documentElement.scrollWidth > W + 1) out.push(`PAGE scrolls sideways: ${document.documentElement.scrollWidth} > ${W}`);
  const clipped = (el) => {
    for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) {
      const ox = getComputedStyle(a).overflowX;
      if (ox === 'auto' || ox === 'scroll' || ox === 'hidden' || ox === 'clip') return a;
    }
    return null;
  };
  const name = (el) => `${el.tagName.toLowerCase()}${el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.') : ''}`;
  for (const el of document.querySelectorAll('body *')) {
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden' || el.closest('[hidden],nextjs-portal,script,style')) continue;
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height) continue;
    const box = clipped(el);
    const scroller = box && ['auto', 'scroll'].includes(getComputedStyle(box).overflowX);
    const clip = getComputedStyle(el).clipPath !== 'none' || getComputedStyle(el).clip !== 'auto' || (r.width <= 1 && r.height <= 1);
    if (clip) continue;
    if (!scroller && (r.right > W + 1 || r.left < -1)) out.push(`OUT OF VIEW ${name(el)} x ${Math.round(r.left)}..${Math.round(r.right)} (width ${W})`);
    if (box && ['hidden', 'clip'].includes(getComputedStyle(box).overflowX)) {
      const b = box.getBoundingClientRect();
      if (r.right > b.right + 1 || r.left < b.left - 1) out.push(`CLIPPED ${name(el)} inside ${name(box)}`);
    }
    if (['auto', 'scroll'].includes(cs.overflowX) && el.scrollWidth > el.clientWidth + 1 && !['PRE', 'CODE', 'TEXTAREA', 'SELECT', 'INPUT'].includes(el.tagName)) out.push(`SCROLLS SIDEWAYS ${name(el)} ${el.scrollWidth} > ${el.clientWidth}`);
    const textOnly = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
    if (textOnly && !['INPUT', 'SELECT', 'TEXTAREA', 'PRE', 'CODE'].includes(el.tagName) && cs.textOverflow !== 'ellipsis' && cs.webkitLineClamp === 'none' && el.scrollWidth > el.clientWidth + 1 && cs.overflowX !== 'auto') {
      out.push(`TEXT OVERFLOWS ${name(el)} ${el.scrollWidth} > ${el.clientWidth}: "${el.textContent.trim().slice(0, 40)}"`);
    }
  }
  return { width: W, url: location.pathname + location.search, problems: [...new Set(out)].slice(0, 20) };
}
