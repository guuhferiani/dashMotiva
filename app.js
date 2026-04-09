// --- Mock Dataset baseado na imagem do usuário ---
const MOCK_DATA = [
    { nome: "ALEX DE SANTOS SOUZA", re: "28-02714", empresa: "Linha 4", eb: 18.2, fc: 28.6, if: 0, clp: 28.6, total: 8 },
    { nome: "BIANCA RODRIGUES MARCELINO POR", re: "59-01708", empresa: "Linhas 8 e 9", eb: 72.7, fc: 57.1, if: 57.1, clp: 71.4, total: 25 },
    { nome: "BRUNO DE ALMEIDA COSTA", re: "59-102047", empresa: "Linhas 8 e 9", eb: 90.9, fc: 78.6, if: 0, clp: 42.9, total: 24 },
    { nome: "DANIEL AVELINO DOS SANTOS PAULA", re: "28-03541", empresa: "Linha 4", eb: 72.7, fc: 78.6, if: 57.1, clp: 14.3, total: 24 },
    { nome: "ELIZEU BALBINO DA SILVA", re: "59-03195", empresa: "Linhas 8 e 9", eb: 81.8, fc: 92.9, if: 85.7, clp: 71.4, total: 33 },
    { nome: "EWERTON SOARES SOUZA", re: "59-102030", empresa: "Linhas 8 e 9", eb: 81.8, fc: 85.7, if: 85.7, clp: 71.4, total: 32 },
    { nome: "GILMERSON SANTOS", re: "59-02315", empresa: "Linhas 8 e 9", eb: 45.5, fc: 42.9, if: 0, clp: 42.9, total: 14 },
    { nome: "HÉLIO FELÍCIO SOUZA", re: "59-03085", empresa: "Linhas 8 e 9", eb: 72.7, fc: 85.7, if: 85.7, clp: 57.1, total: 30 },
    { nome: "KÁSSIO ROCHA", re: "59-03381", empresa: "Linhas 8 e 9", eb: 81.8, fc: 71.4, if: 42.9, clp: 42.9, total: 25 },
    { nome: "MURILO DOS SANTOS MASCARENHAS", re: "59-04587", empresa: "Linhas 8 e 9", eb: 100, fc: 78.6, if: 28.6, clp: 71.4, total: 29 },
    { nome: "PAULO SERGIO NAPOLITANO", re: "59-01797", empresa: "Linhas 8 e 9", eb: 54.5, fc: 57.1, if: 0, clp: 28.6, total: 14 },
    { nome: "RODRIGO MACIEL BIBIANO", re: "59-02849", empresa: "Linhas 8 e 9", eb: 100, fc: 64.3, if: 0, clp: 14.3, total: 21 },
    { nome: "RUTEMBERG WANDERLEY DO NASCIM", re: "59-00332", empresa: "Linhas 8 e 9", eb: 90.9, fc: 57.1, if: 28.6, clp: 57.1, total: 24 },
    { nome: "THAGNER MATOS DE CASTRO", re: "59-01210", empresa: "Linhas 8 e 9", eb: 54.5, fc: 35.7, if: 42.9, clp: 42.9, total: 17 },
    { nome: "THALES AIRTON DE OLIVEIRA SANTOS", re: "59-02095", empresa: "Linhas 8 e 9", eb: 63.6, fc: 78.6, if: 71.4, clp: 57.1, total: 27 },
    { nome: "TIAGO MOREIRA DE SOUZA", re: "59-04915", empresa: "Linhas 8 e 9", eb: 72.7, fc: 57.1, if: 28.6, clp: 28.6, total: 20 },
    { nome: "VAGNER FERREIRA PULCENA", re: "59-04500", empresa: "Linhas 8 e 9", eb: 81.8, fc: 85.7, if: 42.9, clp: 42.9, total: 27 },
];

// --- Estado da Aplicação ---
let currentData = [...MOCK_DATA];
let barChart, pieChart, radarChart;

// --- Elementos DOM ---
const searchInput = document.getElementById('search-input');
const empresaFilter = document.getElementById('filter-empresa');
const perfFilter = document.getElementById('filter-perf');
const perfVal = document.getElementById('perf-val');
const fileInput = document.getElementById('file-input');
const uploadBtn = document.getElementById('upload-trigger');
const dataTable = document.getElementById('data-table').querySelector('tbody');

// --- Inicialização ---
document.addEventListener('DOMContentLoaded', () => {
    initCharts();
    updateDashboard();
    addEventListeners();
});

function addEventListeners() {
    searchInput.addEventListener('input', filterData);
    empresaFilter.addEventListener('change', filterData);
    perfFilter.addEventListener('input', (e) => {
        perfVal.textContent = `${e.target.value}%`;
        filterData();
    });

    uploadBtn.addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', handleFileUpload);
}

// --- ETL Logic ---

function filterData() {
    const searchTerm = searchInput.value.toLowerCase();
    const company = empresaFilter.value;
    const minPerf = parseFloat(perfFilter.value);

    currentData = MOCK_DATA.filter(item => {
        const matchesSearch = item.nome.toLowerCase().includes(searchTerm) || item.re.includes(searchTerm);
        const matchesCompany = company === 'all' || item.empresa === company;
        const matchesPerf = (item.total / 40 * 100) >= minPerf; // Assumindo base 40 pontos max

        return matchesSearch && matchesCompany && matchesPerf;
    });

    updateDashboard();
}

function handleFileUpload(e) {
    const file = e.target.files[0];
    if (!file) return;

    document.getElementById('status-text').textContent = 'Processando...';
    document.getElementById('status-text').className = '';

    const reader = new FileReader();
    reader.onload = (event) => {
        try {
            if (file.name.endsWith('.json')) {
                const data = JSON.parse(event.target.result);
                processLoadedData(data);
            } else if (file.name.endsWith('.csv')) {
                Papa.parse(event.target.result, {
                    header: true,
                    skipEmptyLines: true,
                    complete: (results) => processLoadedData(results.data)
                });
            }
        } catch (err) {
            console.error(err);
            alert('Erro ao processar arquivo. Verifique o formato.');
        }
    };
    reader.readAsText(file);
}

function processLoadedData(data) {
    // Transformação simples para garantir o esquema correto
    const transformed = data.map(item => ({
        nome: item.nome || item.Colaborador || "N/A",
        re: item.re || item.RE || "00-00000",
        empresa: item.empresa || item.Empresa || "Outros",
        eb: parseFloat(String(item.eb).replace(',', '.')) || 0,
        fc: parseFloat(String(item.fc).replace(',', '.')) || 0,
        if: parseFloat(String(item.if).replace(',', '.')) || 0,
        clp: parseFloat(String(item.clp).replace(',', '.')) || 0,
        total: parseFloat(item.total) || 0
    }));

    // Simulação do "Load"
    MOCK_DATA.length = 0;
    MOCK_DATA.push(...transformed);
    currentData = [...MOCK_DATA];
    
    document.getElementById('status-text').textContent = 'Carga Concluída';
    document.getElementById('status-text').className = 'online';
    updateDashboard();
}

// --- UI & Charts ---

function updateDashboard() {
    renderTable();
    updateStats();
    updateCharts();
    document.getElementById('count-text').textContent = currentData.length;
}

function updateStats() {
    if (currentData.length === 0) return;

    const avg = currentData.reduce((acc, curr) => acc + curr.total, 0) / currentData.length;
    document.getElementById('avg-total').textContent = avg.toFixed(1);

    const sorted = [...currentData].sort((a, b) => b.total - a.total);
    const top = sorted[0];
    document.getElementById('top-colab').textContent = top.nome.split(' ')[0];
    document.getElementById('top-val').textContent = `${top.total} pontos`;

    // Empresa líder
    const empGroups = {};
    currentData.forEach(d => {
        if (!empGroups[d.empresa]) empGroups[d.empresa] = { sum: 0, count: 0 };
        empGroups[d.empresa].sum += d.total;
        empGroups[d.empresa].count++;
    });

    let bestEmp = "-";
    let bestAvg = 0;
    Object.keys(empGroups).forEach(emp => {
        const avgEmp = empGroups[emp].sum / empGroups[emp].count;
        if (avgEmp > bestAvg) {
            bestAvg = avgEmp;
            bestEmp = emp;
        }
    });

    document.getElementById('leader-empresa').textContent = bestEmp;
    document.getElementById('leader-avg').textContent = `${bestAvg.toFixed(1)} média`;
}

function renderTable() {
    dataTable.innerHTML = currentData.map(item => {
        const isLinha4 = item.empresa === 'Linha 4';
        const colorClass = isLinha4 ? 'color-l4' : 'color-l89';
        const circleColor = isLinha4 ? 'var(--linha4-color)' : 'var(--linha89-emerald)';

        return `
            <tr>
                <td>${item.nome}</td>
                <td>${item.re}</td>
                <td>
                    <span style="display:inline-flex; align-items:center; gap:8px;">
                        <span style="width:8px; height:8px; border-radius:50%; background:${circleColor}"></span>
                        ${item.empresa}
                    </span>
                </td>
                <td>${item.eb}%</td>
                <td>${item.fc}%</td>
                <td>${item.if}%</td>
                <td>${item.clp}%</td>
                <td style="font-weight:bold; color:var(--accent-primary)">${item.total}</td>
            </tr>
        `;
    }).join('');
}

function initCharts() {
    const commonOptions = {
        theme: { mode: 'dark', palette: 'palette1' },
        chart: { background: 'transparent', toolbar: { show: false } },
        grid: { borderColor: 'rgba(255,255,255,0.05)' }
    };

    // Barra - Performance Total
    barChart = new ApexCharts(document.querySelector("#bar-chart"), {
        ...commonOptions,
        series: [{ name: 'Pontuação Total', data: [] }],
        chart: { ...commonOptions.chart, type: 'bar', height: 550, events: {
            dataPointSelection: (event, chartContext, config) => {
                const index = config.dataPointIndex;
                updateRadarChart(currentData[index]);
            }
        }},
        plotOptions: { bar: { horizontal: true, borderRadius: 4, barHeight: '70%', distributed: true }},
        dataLabels: { enabled: true },
        xaxis: { categories: [] },
        colors: ['#58a6ff', '#bc8cff', '#3fb950', '#d29922', '#f85149']
    });
    barChart.render();

    // Pizza - Empresa
    pieChart = new ApexCharts(document.querySelector("#pie-chart"), {
        ...commonOptions,
        series: [],
        chart: { ...commonOptions.chart, type: 'donut', height: 250 },
        labels: [],
        stroke: { show: false },
        legend: { position: 'bottom' }
    });
    pieChart.render();

    // Radar - Competências
    radarChart = new ApexCharts(document.querySelector("#radar-chart"), {
        ...commonOptions,
        series: [{ name: 'Percentual', data: [0, 0, 0, 0] }],
        chart: { ...commonOptions.chart, type: 'radar', height: 280 },
        xaxis: { categories: ['EB', 'FC', 'IF', 'CLP'] },
        markers: { size: 4 },
        colors: ['#bc8cff']
    });
    radarChart.render();
}

function updateCharts() {
    const categories = currentData.map(d => d.nome.split(' ')[0] + ' ' + d.re.split('-')[1]);
    const values = currentData.map(d => d.total);
    const colors = currentData.map(d => d.empresa === 'Linha 4' ? '#ffeb3b' : '#50c878');

    barChart.updateOptions({ 
        xaxis: { categories },
        colors: colors
    });
    barChart.updateSeries([{ data: values }]);

    const empCount = {};
    currentData.forEach(d => empCount[d.empresa] = (empCount[d.empresa] || 0) + 1);
    
    // Cores específicas para o Donut
    const donutLabels = Object.keys(empCount);
    const donutColors = donutLabels.map(label => label === 'Linha 4' ? '#ffeb3b' : '#50c878');

    pieChart.updateOptions({ 
        labels: donutLabels,
        colors: donutColors
    });
    pieChart.updateSeries(Object.values(empCount));
}

function updateRadarChart(item) {
    if (!item) return;
    radarChart.updateSeries([{
        name: item.nome,
        data: [item.eb, item.fc, item.if, item.clp]
    }]);
}
