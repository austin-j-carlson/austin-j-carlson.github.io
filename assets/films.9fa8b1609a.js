// Row order follows Figure 5a, all at 5 mg/mL.
(() => {
  const table = document.getElementById('film-table');
  if (!table) return;
  const items = [...table.querySelectorAll('tbody tr')];
  const result = document.getElementById('dose-note');
  const base = Number(items[0].dataset.mid);
  function pick(row) {
    for (const tr of items) tr.querySelector('input').checked = tr === row;
    const T = Number(row.dataset.mid);
    const delta = T-base;
    result.textContent = row.dataset.uv + ' s of UV light. The blue-to-red midpoint is '+
      T.toFixed(1)+' °C'+(delta ? ', up '+delta.toFixed(1)+' °C from the 5 s film.' : '. This is the shortest exposure we tested.');
  }
  for (const row of items) {
    const choice=row.querySelector('input');
    choice.onchange = () => pick(row);
    row.onclick = () => pick(row);
  }
  pick(items[0]);
})();
