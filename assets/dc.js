/* Tiny runtime for the BidBud site's animated parts.
   Each page puts its template in <template id="dc-tpl"> and its logic in a
   script that defines `class Component extends DCLogic`. */
(function () {
  class DCLogic {
    constructor(props) { this.props = props || {}; this.state = {}; }
    setState(patch) { Object.assign(this.state, patch); if (this._update) this._update(); }
  }
  window.DCLogic = DCLogic;

  const RE = /\{\{\s*([^}]+?)\s*\}\}/g;
  const lookup = (scopes, expr) => {
    if (expr === 'true') return true;
    if (expr === 'false') return false;
    const parts = expr.split('.');
    for (let i = scopes.length - 1; i >= 0; i--) {
      if (scopes[i] && parts[0] in scopes[i]) {
        let v = scopes[i];
        for (const p of parts) v = v == null ? undefined : v[p];
        return v;
      }
    }
    return undefined;
  };
  const interp = (str, scopes) => str.replace(RE, (_, e) => { const v = lookup(scopes, e); return v == null ? '' : String(v); });
  const single = (str) => { const m = str.match(/^\s*\{\{\s*([^}]+?)\s*\}\}\s*$/); return m ? m[1] : null; };

  // Turn a node tree into a list of updaters. `scopes` is a function returning the scope chain.
  function bind(root, scopes, ups) {
    const walk = (node) => {
      if (node.nodeType === 3) {
        if (RE.test(node.nodeValue)) { RE.lastIndex = 0; const src = node.nodeValue; ups.push(() => { const v = interp(src, scopes()); if (node.nodeValue !== v) node.nodeValue = v; }); }
        RE.lastIndex = 0; return;
      }
      if (node.nodeType !== 1) return;
      const tag = node.tagName.toLowerCase();
      if (tag === 'sc-if') { ups.push(makeIf(node, scopes)); return; }
      if (tag === 'sc-for') { ups.push(makeFor(node, scopes)); return; }
      for (const a of Array.from(node.attributes)) {
        if (a.name.startsWith('hint-')) { node.removeAttribute(a.name); continue; }
        if (!a.value.includes('{{')) continue;
        if (a.name.startsWith('on')) {
          const expr = single(a.value), ev = a.name.slice(2).toLowerCase();
          node.removeAttribute(a.name);
          node.addEventListener(ev, (e) => { const f = lookup(scopes(), expr); if (typeof f === 'function') f(e); });
          continue;
        }
        const src = a.value, name = a.name;
        ups.push(() => { const v = interp(src, scopes()); if (node.getAttribute(name) !== v) node.setAttribute(name, v); });
      }
      Array.from(node.childNodes).forEach(walk);
    };
    walk(root);
  }

  function makeIf(el, scopes) {
    const expr = single(el.getAttribute('value'));
    const tpl = document.createElement('template'); tpl.innerHTML = el.innerHTML;
    const anchor = document.createComment('if'); el.replaceWith(anchor);
    let inst = null;
    return () => {
      const on = !!lookup(scopes(), expr);
      if (on && !inst) {
        const frag = tpl.content.cloneNode(true), nodes = Array.from(frag.childNodes), ups = [];
        nodes.forEach((n) => bind(n, scopes, ups));
        anchor.after(frag); inst = { nodes, ups };
      } else if (!on && inst) { inst.nodes.forEach((n) => n.remove()); inst = null; }
      if (inst) inst.ups.forEach((u) => u());
    };
  }

  function makeFor(el, scopes) {
    const expr = single(el.getAttribute('list')), as = el.getAttribute('as');
    const tpl = document.createElement('template'); tpl.innerHTML = el.innerHTML;
    const anchor = document.createComment('for'); el.replaceWith(anchor);
    let insts = new Map();
    return () => {
      const list = lookup(scopes(), expr) || [], next = new Map();
      let after = anchor;
      list.forEach((item, i) => {
        let key = JSON.stringify(item); while (next.has(key)) key += '#';
        let inst = insts.get(key);
        if (inst) insts.delete(key);
        else {
          const local = {}; const frag = tpl.content.cloneNode(true), nodes = Array.from(frag.childNodes), ups = [];
          const sc = () => scopes().concat([local]);
          nodes.forEach((n) => bind(n, sc, ups));
          inst = { nodes, ups, local };
        }
        inst.local[as] = item; inst.local.index = i;
        inst.nodes.forEach((n) => { if (after.nextSibling !== n) after.after(n); after = n; });
        inst.ups.forEach((u) => u());
        next.set(key, inst);
      });
      insts.forEach((inst) => inst.nodes.forEach((n) => n.remove()));
      insts = next;
    };
  }

  window.dcMount = function (Component) {
    const tpl = document.getElementById('dc-tpl');
    const host = document.createElement('div');
    host.appendChild(tpl.content.cloneNode(true));
    const comp = new Component({});
    let vals = {};
    const ups = [];
    bind(host, () => [vals], ups);
    let queued = false;
    const render = () => { queued = false; vals = comp.renderVals ? comp.renderVals() : {}; ups.forEach((u) => u()); };
    comp._update = () => { if (!queued) { queued = true; requestAnimationFrame(render); } };
    render();
    while (host.firstChild) tpl.before(host.firstChild);
    tpl.remove();
    if (comp.componentDidMount) comp.componentDidMount();
  };
})();
