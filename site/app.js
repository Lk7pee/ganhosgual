const MONTHS = [
  { label: 'Jan', revenue: 39200, expenses: 25900 }, { label: 'Fev', revenue: 42800, expenses: 27400 },
  { label: 'Mar', revenue: 41700, expenses: 28300 }, { label: 'Abr', revenue: 46100, expenses: 29100 },
  { label: 'Mai', revenue: 44300, expenses: 30200 }, { label: 'Jun', revenue: 48900, expenses: 31100 },
  { label: 'Jul', revenue: 47400, expenses: 31800 }, { label: 'Ago', revenue: 52200, expenses: 32900 },
  { label: 'Set', revenue: 50100, expenses: 33600 }, { label: 'Out', revenue: 54800, expenses: 34800 },
  { label: 'Nov', revenue: 53500, expenses: 35100 }, { label: 'Dez', revenue: 58200, expenses: 37900 }
].map(month => ({ ...month, profit: month.revenue - month.expenses }));

const currency = value => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 }).format(value);
const percent = value => `${value.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%`;
let selectedRange = 12;

function currentData() { return MONTHS.slice(-selectedRange); }
function updateMetrics() {
  const entries = currentData();
  const revenue = entries.reduce((sum, m) => sum + m.revenue, 0);
  const expenses = entries.reduce((sum, m) => sum + m.expenses, 0);
  const profit = revenue - expenses;
  document.querySelector('[data-metric="revenue"]').textContent = currency(revenue);
  document.querySelector('[data-metric="expenses"]').textContent = currency(expenses);
  document.querySelector('[data-metric="profit"]').textContent = currency(profit);
  document.querySelector('[data-metric="average"]').textContent = currency(revenue / entries.length);
  document.querySelector('[data-average-period]').textContent = `● ${entries.length} meses`;
  document.querySelector('[data-chart-total]').textContent = currency(revenue);
  const margin = profit / revenue * 100;
  const marginValue = margin.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  document.querySelector('[data-margin-value]').textContent = marginValue;
  document.querySelector('[data-margin]').textContent = percent(margin);
  document.querySelector('[data-expense-share]').textContent = percent(100 - margin);
  document.querySelector('.donut').setAttribute('aria-label', `Margem de lucro simulada: ${marginValue} por cento`);
  const circumference = 2 * Math.PI * 78;
  document.querySelector('.donut-progress').style.strokeDasharray = `${(circumference * margin / 100).toFixed(1)} ${circumference.toFixed(1)}`;
  renderChart(entries);
  renderTable(entries);
}

function renderChart(entries) {
  const width = 720, height = 220, pad = 4;
  const x = i => entries.length === 1 ? width / 2 : pad + i * (width - pad * 2) / (entries.length - 1);
  const y = value => height - (value / 60000) * height;
  const pathFor = key => entries.map((m, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(m[key]).toFixed(1)}`).join(' ');
  const revenuePath = pathFor('revenue');
  document.querySelector('.line-revenue').setAttribute('d', revenuePath);
  document.querySelector('.line-expenses').setAttribute('d', pathFor('expenses'));
  document.querySelector('.line-profit').setAttribute('d', pathFor('profit'));
  document.querySelector('.area-revenue').setAttribute('d', `${revenuePath} L${x(entries.length - 1)} ${height} L${x(0)} ${height} Z`);
  document.querySelector('.chart-points').innerHTML = entries.map((m, i) => `<circle class="point-revenue" cx="${x(i)}" cy="${y(m.revenue)}" r="3"><title>${m.label}: receita ${currency(m.revenue)}, despesas ${currency(m.expenses)}, lucro ${currency(m.profit)}</title></circle>`).join('');
  document.querySelector('.x-axis').innerHTML = entries.map(m => `<span>${m.label}</span>`).join('');
  document.querySelector('.main-chart').setAttribute('aria-label', `Receita, despesas e lucro líquido fictícios nos últimos ${entries.length} meses`);
}

function renderTable(entries) {
  const visible = [...entries].reverse().slice(0, 6);
  document.querySelector('#monthly-rows').innerHTML = visible.map(m => `<tr><td>${m.label}/2026</td><td>${currency(m.revenue)}</td><td>${currency(m.expenses)}</td><td class="positive-text">${currency(m.profit)}</td><td>${percent(m.profit / m.revenue * 100)}</td></tr>`).join('');
}

document.querySelectorAll('[data-range]').forEach(button => button.addEventListener('click', () => {
  selectedRange = Number(button.dataset.range);
  document.querySelectorAll('[data-range]').forEach(item => {
    const selected = item === button;
    item.classList.toggle('selected', selected);
    item.setAttribute('aria-pressed', String(selected));
  });
  updateMetrics();
}));

let toastTimer;
function showToast(message) {
  const toast = document.querySelector('#toast');
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2800);
}

document.querySelector('#export-button').addEventListener('click', () => {
  const rows = [['Mês', 'Receitas fictícias (R$)', 'Despesas fictícias (R$)', 'Lucro líquido fictício (R$)', 'Margem (%)'], ...currentData().map(m => [`${m.label}/2026`, m.revenue, m.expenses, m.profit, (m.profit / m.revenue * 100).toFixed(1).replace('.', ',')])];
  const csv = '\uFEFF' + rows.map(row => row.join(';')).join('\r\n') + '\r\n\r\nTodos os valores são fictícios e não representam resultados financeiros reais.';
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  link.download = `gualbertos-tech-simulacao-${selectedRange}-meses.csv`;
  link.click();
  URL.revokeObjectURL(link.href);
  showToast('Relatório demonstrativo exportado em CSV. Valores fictícios.');
});

document.querySelectorAll('.small-more, #view-all, .date-button, .workspace-switch, .notification').forEach(button => button.addEventListener('click', () => showToast('Esta ação é apenas ilustrativa nesta demonstração.')));
updateMetrics();
