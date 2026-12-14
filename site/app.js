const MONTHS = [
  { label: 'Jan', revenue: 39200, expenses: 25900 }, { label: 'Fev', revenue: 42800, expenses: 27400 },
  { label: 'Mar', revenue: 41700, expenses: 28300 }, { label: 'Abr', revenue: 46100, expenses: 29100 },
  { label: 'Mai', revenue: 44300, expenses: 30200 }, { label: 'Jun', revenue: 48900, expenses: 31100 },
  { label: 'Jul', revenue: 47400, expenses: 31800 }, { label: 'Ago', revenue: 52200, expenses: 32900 },
  { label: 'Set', revenue: 50100, expenses: 33600 }, { label: 'Out', revenue: 54800, expenses: 34800 },
  { label: 'Nov', revenue: 53500, expenses: 35100 }, { label: 'Dez', revenue: 243200, expenses: 69900 }
].map(month => ({ ...month, profit: month.revenue - month.expenses }));

const TIME_ZONE = 'America/Fortaleza';
const now = new Date();
const dateParts = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: TIME_ZONE, year: 'numeric', month: 'numeric', day: 'numeric' }).formatToParts(now).map(part => [part.type, part.value]));
const reportDate = new Date(Number(dateParts.year), Number(dateParts.month) - 1, Number(dateParts.day), 12);
const reportYear = reportDate.getFullYear();
// O histórico termina no mês atual; o último mês inclui as movimentações de hoje.
MONTHS.forEach((month, index) => {
  const date = new Date(reportYear, reportDate.getMonth() - 11 + index, 1);
  month.label = new Intl.DateTimeFormat('pt-BR', { month: 'short' }).format(date).replace('.', '');
  month.period = `${month.label}/${date.getFullYear()}`;
  month.date = date;
});
const TODAY = [
  { label: '08h', revenue: 0, expenses: 0 },
  { label: '09h', revenue: 0, expenses: 1240 },
  { label: '10h', revenue: 20000, expenses: 1240 },
  { label: '12h', revenue: 20000, expenses: 1240 },
  { label: '14h35', revenue: 185000, expenses: 1240 },
  { label: '15h', revenue: 185000, expenses: 32000 }
].map(entry => ({ ...entry, profit: entry.revenue - entry.expenses }));
const ACTIVITIES = [
  { name: 'Contrato empresarial · venda', time: '14:35', amount: 165000, kind: 'income' },
  { name: 'Entrega e operação do contrato', time: '15:00', amount: 30760, kind: 'expense' },
  { name: 'Projeto Aurora', time: '10:42', amount: 20000, kind: 'income' },
  { name: 'Infraestrutura cloud', time: '09:18', amount: 1240, kind: 'expense' }
].sort((a, b) => b.time.localeCompare(a.time));
const currency = value => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 }).format(value);
const percent = value => `${value.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%`;
const fullDate = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'long' }).format(reportDate);
let selectedRange = 'today';

function currentData() {
  if (selectedRange === 'today') return TODAY;
  return MONTHS.slice(-(selectedRange === 'month' ? 1 : Number(selectedRange)));
}
function totals(entries) {
  // Os pontos intradiários são saldos acumulados, portanto não devem ser somados.
  if (selectedRange === 'today') return { ...entries[entries.length - 1] };
  return entries.reduce((sum, entry) => ({ revenue: sum.revenue + entry.revenue, expenses: sum.expenses + entry.expenses, profit: sum.profit + entry.profit }), { revenue: 0, expenses: 0, profit: 0 });
}
function growth(value, baseline) { return (value / baseline - 1) * 100; }
function updateMetrics() {
  const entries = currentData();
  const { revenue, expenses, profit } = totals(entries);
  const isToday = selectedRange === 'today';
  const historical = MONTHS.slice(0, -1);
  const baseline = historical.reduce((sum, m) => ({ revenue: sum.revenue + m.revenue, expenses: sum.expenses + m.expenses, profit: sum.profit + m.profit }), { revenue: 0, expenses: 0, profit: 0 });
  const divisor = isToday ? historical.reduce((sum, m) => sum + new Date(m.date.getFullYear(), m.date.getMonth() + 1, 0).getDate(), 0) : historical.length;
  const comparisonCount = isToday ? 1 : entries.length;
  const revenueGrowth = growth(revenue / comparisonCount, baseline.revenue / divisor);
  for (const [key, value] of Object.entries({ revenue, expenses, profit })) {
    document.querySelector(`[data-metric="${key}"]`).textContent = currency(value);
    const card = document.querySelector(`[data-metric="${key}"]`).closest('.metric-card');
    const change = growth(value / comparisonCount, baseline[key] / divisor);
    card.querySelector('.change').textContent = `${change >= 0 ? '↗ +' : '↘ '}${percent(change)}`;
    card.querySelector('.change').classList.toggle('positive', key === 'expenses' ? change <= 0 : change >= 0);
    card.querySelector('.change').classList.toggle('negative', key === 'expenses' ? change > 0 : change < 0);
    card.querySelector('.metric-foot > span:last-child').textContent = isToday ? 'vs. média diária anterior' : 'vs. média mensal anterior';
  }
  document.querySelector('[data-metric="average"]').textContent = currency(isToday ? baseline.revenue / divisor : revenue / entries.length);
  document.querySelector('[data-average-label]').textContent = isToday ? 'Média diária anterior' : 'Média mensal';
  document.querySelector('[data-average-period]').textContent = isToday ? '● Histórico' : `● ${entries.length} ${entries.length === 1 ? 'mês' : 'meses'}`;
  document.querySelector('[data-chart-total]').textContent = currency(revenue);
  document.querySelector('[data-chart-growth]').textContent = `↗ +${percent(revenueGrowth)}`;
  document.querySelector('[data-current-date]').textContent = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(reportDate).toUpperCase();
  document.querySelector('[data-date-range]').textContent = isToday ? `Hoje · ${new Intl.DateTimeFormat('pt-BR').format(reportDate)}` : `${entries[0].period} — ${entries[entries.length - 1].period}`;
  const margin = revenue ? profit / revenue * 100 : 0;
  document.querySelector('[data-margin-value]').textContent = margin.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  document.querySelector('[data-margin]').textContent = percent(margin);
  document.querySelector('[data-expense-share]').textContent = percent(100 - margin);
  document.querySelector('.donut').setAttribute('aria-label', `Margem de lucro: ${percent(margin)}`);
  const circumference = 2 * Math.PI * 78;
  document.querySelector('.donut-progress').style.strokeDasharray = `${(circumference * margin / 100).toFixed(1)} ${circumference.toFixed(1)}`;
  const historicalMargin = baseline.profit / baseline.revenue * 100;
  document.querySelector('[data-margin-insight]').textContent = `Margem ${percent(margin)}: ${(margin - historicalMargin).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} p.p. acima da média histórica de ${percent(historicalMargin)}.`;
  document.querySelector('[data-table-title]').textContent = isToday ? 'Resumo de hoje' : 'Resumo mensal';
  document.querySelector('[data-table-description]').textContent = isToday ? 'Saldos acumulados ao longo do dia' : 'Desempenho financeiro por mês';
  document.querySelector('[data-table-period]').textContent = isToday ? 'HORÁRIO' : 'MÊS';
  document.querySelector('[data-table-note]').textContent = isToday ? 'Venda de R$ 165 mil às 14:35 · lucro do dia de R$ 153 mil.' : 'O mês atual inclui as receitas e despesas de hoje.';
  document.querySelector('[data-activity-period]').textContent = `Movimentações de hoje · ${fullDate}`;
  renderChart(entries);
  renderTable(entries);
}

function renderChart(entries) {
  const width = 720, height = 220, pad = 4;
  const x = i => entries.length === 1 ? width / 2 : pad + i * (width - pad * 2) / (entries.length - 1);
  const maximum = Math.ceil(Math.max(...entries.map(m => Math.max(m.revenue, m.expenses, m.profit))) / 20000) * 20000 || 20000;
  const y = value => height - (value / maximum) * height;
  document.querySelector('.y-axis').innerHTML = [1, .75, .5, .25, 0].map(fraction => `<span>${currency(maximum * fraction)}</span>`).join('');
  const pathFor = key => entries.map((m, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(m[key]).toFixed(1)}`).join(' ');
  const revenuePath = pathFor('revenue');
  document.querySelector('.line-revenue').setAttribute('d', revenuePath);
  document.querySelector('.line-expenses').setAttribute('d', pathFor('expenses'));
  document.querySelector('.line-profit').setAttribute('d', pathFor('profit'));
  document.querySelector('.area-revenue').setAttribute('d', `${revenuePath} L${x(entries.length - 1)} ${height} L${x(0)} ${height} Z`);
  document.querySelector('.chart-points').innerHTML = entries.map((m, i) => `<circle class="point-revenue" cx="${x(i)}" cy="${y(m.revenue)}" r="3"><title>${m.label}: receita ${currency(m.revenue)}, despesas ${currency(m.expenses)}, lucro ${currency(m.profit)}</title></circle>`).join('');
  document.querySelector('.x-axis').innerHTML = entries.map(m => `<span>${m.label}</span>`).join('');
  document.querySelector('.main-chart').setAttribute('aria-label', `Receita, despesas e lucro líquido ${selectedRange === 'today' ? 'acumulados hoje' : 'por mês no período selecionado'}`);
}

function renderTable(entries) {
  const visible = [...entries].reverse();
  document.querySelector('#monthly-rows').innerHTML = visible.map(m => `<tr><td>${selectedRange === 'today' ? m.label : m.period}</td><td>${currency(m.revenue)}</td><td>${currency(m.expenses)}</td><td class="positive-text">${currency(m.profit)}</td><td>${m.revenue ? percent(m.profit / m.revenue * 100) : '—'}</td></tr>`).join('');
}

document.querySelectorAll('[data-range]').forEach(button => button.addEventListener('click', () => {
  selectedRange = button.dataset.range;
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
  const rows = [[selectedRange === 'today' ? 'Horário (acumulado)' : 'Mês', 'Receitas (R$)', 'Despesas (R$)', 'Lucro líquido (R$)', 'Margem (%)'], ...currentData().map(m => [selectedRange === 'today' ? `${fullDate} ${m.label}` : m.period, m.revenue, m.expenses, m.profit, m.revenue ? (m.profit / m.revenue * 100).toFixed(1).replace('.', ',') : ''])];
  const csv = '\uFEFF' + rows.map(row => row.join(';')).join('\r\n');
  const link = document.createElement('a');
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  link.href = url;
  link.download = `gualbertos-tech-${dateParts.year}-${dateParts.month.padStart(2, '0')}-${dateParts.day.padStart(2, '0')}-${selectedRange}.csv`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  showToast('Relatório exportado em CSV.');
});
document.querySelector('[data-activities]').innerHTML = ACTIVITIES.map(item => `<div class="activity-item ${item.amount === 165000 ? 'large-sale' : ''}"><span class="activity-icon ${item.kind}">${item.kind === 'income' ? '↗' : '↘'}</span><span class="activity-info"><strong>${item.name}</strong><small>${item.kind === 'income' ? 'Receita' : 'Despesa'} · Hoje, ${item.time}</small></span><span class="activity-amount ${item.kind === 'income' ? 'positive-text' : ''}">${item.kind === 'income' ? '+' : '−'} ${currency(item.amount)}</span></div>`).join('');
document.querySelector('#view-all').addEventListener('click', () => document.querySelector('#export-button').click());
document.querySelector('.date-button').addEventListener('click', () => {
  document.querySelector('.range-switch').scrollIntoView({ behavior: 'smooth', block: 'center' });
  document.querySelector(`[data-range="${selectedRange}"]`).focus({ preventScroll: true });
  showToast('Escolha o período: hoje, este mês, 3, 6 ou 12 meses.');
});
document.querySelector('.notification').addEventListener('click', () => showToast('Venda de R$ 165 mil no resumo de hoje.'));
document.querySelector('.workspace-switch').addEventListener('click', () => showToast("Workspace atual: Gualberto's Tech."));
document.querySelectorAll('.small-more').forEach(button => button.addEventListener('click', () => showToast(button.closest('.margin-panel') ? document.querySelector('[data-margin-insight]').textContent : 'Entradas de R$ 185 mil e despesas de R$ 32 mil hoje.')));
updateMetrics();
