// Funcionalidades de Relatórios e Dashboard

let dashboardCharts = {};

// Carregar dados do dashboard
async function loadDashboard() {
    try {
        const metrics = await apiRequest('reports/dashboard');
        if (metrics) {
            updateDashboardMetrics(metrics);
        }
        
        // Carregar gráficos
        await loadDashboardCharts();
    } catch (error) {
        console.error('Erro ao carregar dashboard:', error);
        showNotification('Erro ao carregar dados do dashboard', 'error');
    }
}

function updateDashboardMetrics(metrics) {
    // Criar cards de métricas se não existirem
    if (!document.getElementById('dashboardMetrics')) {
        createDashboardMetrics();
    }
    
    // Atualizar valores
    document.getElementById('totalCandidates').textContent = metrics.total_candidatos || 0;
    document.getElementById('totalJobs').textContent = metrics.total_vagas || 0;
    document.getElementById('openJobs').textContent = metrics.vagas_abertas || 0;
    document.getElementById('aptCandidates').textContent = metrics.candidatos_aptos || 0;
    document.getElementById('todayInterviews').textContent = metrics.entrevistas_hoje || 0;
    document.getElementById('monthlyHires').textContent = metrics.contratados_mes || 0;
}

function createDashboardMetrics() {
    const metricsHTML = `
        <div id="dashboardMetrics" class="dashboard-metrics">
            <div class="metric-card">
                <div class="metric-icon">
                    <i class="fas fa-users"></i>
                </div>
                <div class="metric-content">
                    <div class="metric-value" id="totalCandidates">0</div>
                    <div class="metric-label">Total de Candidatos</div>
                </div>
            </div>
            
            <div class="metric-card">
                <div class="metric-icon">
                    <i class="fas fa-briefcase"></i>
                </div>
                <div class="metric-content">
                    <div class="metric-value" id="totalJobs">0</div>
                    <div class="metric-label">Total de Vagas</div>
                </div>
            </div>
            
            <div class="metric-card">
                <div class="metric-icon">
                    <i class="fas fa-door-open"></i>
                </div>
                <div class="metric-content">
                    <div class="metric-value" id="openJobs">0</div>
                    <div class="metric-label">Vagas Abertas</div>
                </div>
            </div>
            
            <div class="metric-card">
                <div class="metric-icon">
                    <i class="fas fa-user-check"></i>
                </div>
                <div class="metric-content">
                    <div class="metric-value" id="aptCandidates">0</div>
                    <div class="metric-label">Candidatos Aptos</div>
                </div>
            </div>
            
            <div class="metric-card">
                <div class="metric-icon">
                    <i class="fas fa-calendar-day"></i>
                </div>
                <div class="metric-content">
                    <div class="metric-value" id="todayInterviews">0</div>
                    <div class="metric-label">Entrevistas Hoje</div>
                </div>
            </div>
            
            <div class="metric-card">
                <div class="metric-icon">
                    <i class="fas fa-handshake"></i>
                </div>
                <div class="metric-content">
                    <div class="metric-value" id="monthlyHires">0</div>
                    <div class="metric-label">Contratações (Mês)</div>
                </div>
            </div>
        </div>
    `;
    
    const reportsTab = document.getElementById('reports');
    reportsTab.insertAdjacentHTML('afterbegin', metricsHTML);
}

async function loadDashboardCharts() {
    // Gráfico de candidatos por vaga
    await loadCandidatesByJobChart();
    
    // Gráfico de status dos candidatos
    await loadCandidateStatusChart();
    
    // Gráfico de funil de conversão
    await loadFunnelConversionChart();
    
    // Gráfico de candidatos por faixa etária
    await loadAgeGroupChart();
    
    // Gráfico de produtividade
    await loadProductivityChart();
}

async function loadCandidatesByJobChart() {
    const data = await apiRequest('reports/candidates-by-job');
    if (data && data.length > 0) {
        const ctx = document.getElementById('candidatesPerJobChart');
        if (ctx) {
            // Destruir gráfico anterior se existir
            if (dashboardCharts.candidatesPerJob) {
                dashboardCharts.candidatesPerJob.destroy();
            }
            
            dashboardCharts.candidatesPerJob = new Chart(ctx, {
                type: 'bar',
                data: {
                    labels: data.map(item => item.vaga_titulo),
                    datasets: [
                        {
                            label: 'Total',
                            data: data.map(item => item.total_candidatos),
                            backgroundColor: 'rgba(102, 126, 234, 0.8)',
                            borderColor: 'rgba(102, 126, 234, 1)',
                            borderWidth: 1
                        },
                        {
                            label: 'Aptos',
                            data: data.map(item => item.candidatos_aptos),
                            backgroundColor: 'rgba(40, 167, 69, 0.8)',
                            borderColor: 'rgba(40, 167, 69, 1)',
                            borderWidth: 1
                        },
                        {
                            label: 'Inaptos',
                            data: data.map(item => item.candidatos_inaptos),
                            backgroundColor: 'rgba(220, 53, 69, 0.8)',
                            borderColor: 'rgba(220, 53, 69, 1)',
                            borderWidth: 1
                        }
                    ]
                },
                options: {
                    responsive: true,
                    plugins: {
                        title: {
                            display: true,
                            text: 'Candidatos por Vaga'
                        },
                        legend: {
                            position: 'top'
                        }
                    },
                    scales: {
                        y: {
                            beginAtZero: true
                        }
                    }
                }
            });
        }
    }
}

async function loadCandidateStatusChart() {
    const data = await apiRequest('reports/candidate-status');
    if (data && data.length > 0) {
        const ctx = document.getElementById('candidateStatusChart');
        if (ctx) {
            if (dashboardCharts.candidateStatus) {
                dashboardCharts.candidateStatus.destroy();
            }
            
            const colors = {
                'Apto': 'rgba(40, 167, 69, 0.8)',
                'Inapto': 'rgba(220, 53, 69, 0.8)',
                'Em Análise': 'rgba(255, 193, 7, 0.8)'
            };
            
            dashboardCharts.candidateStatus = new Chart(ctx, {
                type: 'doughnut',
                data: {
                    labels: data.map(item => item.status_candidato),
                    datasets: [{
                        data: data.map(item => item.total),
                        backgroundColor: data.map(item => colors[item.status_candidato] || 'rgba(108, 117, 125, 0.8)'),
                        borderWidth: 2,
                        borderColor: '#fff'
                    }]
                },
                options: {
                    responsive: true,
                    plugins: {
                        title: {
                            display: true,
                            text: 'Status dos Candidatos'
                        },
                        legend: {
                            position: 'bottom'
                        },
                        tooltip: {
                            callbacks: {
                                label: function(context) {
                                    const item = data[context.dataIndex];
                                    return `${item.status_candidato}: ${item.total} (${item.percentagem}%)`;
                                }
                            }
                        }
                    }
                }
            });
        }
    }
}

async function loadFunnelConversionChart() {
    const data = await apiRequest('reports/funnel-conversion');
    if (data && data.length > 0) {
        const ctx = document.getElementById('funnelConversionChart');
        if (ctx) {
            if (dashboardCharts.funnelConversion) {
                dashboardCharts.funnelConversion.destroy();
            }
            
            dashboardCharts.funnelConversion = new Chart(ctx, {
                type: 'line',
                data: {
                    labels: data.map(item => item.etapa),
                    datasets: [{
                        label: 'Candidatos',
                        data: data.map(item => item.total_candidatos),
                        borderColor: 'rgba(102, 126, 234, 1)',
                        backgroundColor: 'rgba(102, 126, 234, 0.1)',
                        fill: true,
                        tension: 0.4,
                        pointBackgroundColor: 'rgba(102, 126, 234, 1)',
                        pointBorderColor: '#fff',
                        pointBorderWidth: 2,
                        pointRadius: 6
                    }]
                },
                options: {
                    responsive: true,
                    plugins: {
                        title: {
                            display: true,
                            text: 'Funil de Conversão'
                        },
                        tooltip: {
                            callbacks: {
                                label: function(context) {
                                    const item = data[context.dataIndex];
                                    return `${item.etapa}: ${item.total_candidatos} candidatos (${item.percentagem}%)`;
                                }
                            }
                        }
                    },
                    scales: {
                        y: {
                            beginAtZero: true
                        }
                    }
                }
            });
        }
    }
}

async function loadAgeGroupChart() {
    const data = await apiRequest('reports/age-groups');
    if (data && data.length > 0) {
        // Criar canvas se não existir
        let canvas = document.getElementById('ageGroupChart');
        if (!canvas) {
            const chartContainer = document.createElement('div');
            chartContainer.className = 'report-card';
            chartContainer.innerHTML = `
                <h3>Candidatos por Faixa Etária</h3>
                <canvas id="ageGroupChart"></canvas>
            `;
            document.querySelector('.reports-grid').appendChild(chartContainer);
            canvas = document.getElementById('ageGroupChart');
        }
        
        if (dashboardCharts.ageGroup) {
            dashboardCharts.ageGroup.destroy();
        }
        
        dashboardCharts.ageGroup = new Chart(canvas, {
            type: 'pie',
            data: {
                labels: data.map(item => item.faixa_etaria),
                datasets: [{
                    data: data.map(item => item.total_candidatos),
                    backgroundColor: [
                        'rgba(255, 99, 132, 0.8)',
                        'rgba(54, 162, 235, 0.8)',
                        'rgba(255, 205, 86, 0.8)',
                        'rgba(75, 192, 192, 0.8)',
                        'rgba(153, 102, 255, 0.8)'
                    ],
                    borderWidth: 2,
                    borderColor: '#fff'
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        position: 'bottom'
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                const item = data[context.dataIndex];
                                return `${item.faixa_etaria}: ${item.total_candidatos} (${item.percentagem}%)`;
                            }
                        }
                    }
                }
            }
        });
    }
}

async function loadProductivityChart() {
    const data = await apiRequest('reports/productivity?period=month');
    if (data && data.data && data.data.length > 0) {
        // Criar canvas se não existir
        let canvas = document.getElementById('productivityChart');
        if (!canvas) {
            const chartContainer = document.createElement('div');
            chartContainer.className = 'report-card';
            chartContainer.innerHTML = `
                <h3>Produtividade - Candidatos Cadastrados</h3>
                <canvas id="productivityChart"></canvas>
            `;
            document.querySelector('.reports-grid').appendChild(chartContainer);
            canvas = document.getElementById('productivityChart');
        }
        
        if (dashboardCharts.productivity) {
            dashboardCharts.productivity.destroy();
        }
        
        dashboardCharts.productivity = new Chart(canvas, {
            type: 'bar',
            data: {
                labels: data.data.map(item => item.periodo),
                datasets: [{
                    label: 'Candidatos Cadastrados',
                    data: data.data.map(item => item.candidatos_cadastrados),
                    backgroundColor: 'rgba(75, 192, 192, 0.8)',
                    borderColor: 'rgba(75, 192, 192, 1)',
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true
                    }
                }
            }
        });
    }
}

// Função para exportar relatórios
async function exportReport(reportType, format = 'csv') {
    try {
        let data;
        let filename;
        
        switch (reportType) {
            case 'candidates':
                data = await apiRequest('candidates');
                filename = 'candidatos';
                break;
            case 'jobs':
                data = await apiRequest('jobs');
                filename = 'vagas';
                break;
            case 'candidates-by-job':
                data = await apiRequest('reports/candidates-by-job');
                filename = 'candidatos_por_vaga';
                break;
            case 'never-hire':
                data = await apiRequest('reports/never-hire');
                filename = 'nunca_contratar';
                break;
            default:
                showNotification('Tipo de relatório não suportado', 'error');
                return;
        }
        
        if (data && data.length > 0) {
            if (format === 'csv') {
                exportToCSV(data, filename);
            } else if (format === 'json') {
                exportToJSON(data, filename);
            }
            showNotification('Relatório exportado com sucesso!', 'success');
        } else {
            showNotification('Nenhum dado encontrado para exportar', 'warning');
        }
    } catch (error) {
        console.error('Erro ao exportar relatório:', error);
        showNotification('Erro ao exportar relatório', 'error');
    }
}

function exportToCSV(data, filename) {
    if (!data || data.length === 0) return;
    
    const headers = Object.keys(data[0]);
    const csvContent = [
        headers.join(','),
        ...data.map(row => headers.map(header => {
            const value = row[header] || '';
            // Escapar aspas e adicionar aspas se necessário
            return typeof value === 'string' && (value.includes(',') || value.includes('"') || value.includes('\n')) 
                ? `"${value.replace(/"/g, '""')}"` 
                : value;
        }).join(','))
    ].join('\n');
    
    downloadFile(csvContent, `${filename}.csv`, 'text/csv');
}

function exportToJSON(data, filename) {
    const jsonContent = JSON.stringify(data, null, 2);
    downloadFile(jsonContent, `${filename}.json`, 'application/json');
}

function downloadFile(content, filename, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
}

// Criar botões de exportação
function createExportButtons() {
    const exportHTML = `
        <div class="export-section">
            <h3>Exportar Relatórios</h3>
            <div class="export-buttons">
                <button class="btn btn-success btn-sm" onclick="exportReport('candidates', 'csv')">
                    <i class="fas fa-download"></i> Candidatos (CSV)
                </button>
                <button class="btn btn-success btn-sm" onclick="exportReport('jobs', 'csv')">
                    <i class="fas fa-download"></i> Vagas (CSV)
                </button>
                <button class="btn btn-success btn-sm" onclick="exportReport('candidates-by-job', 'csv')">
                    <i class="fas fa-download"></i> Candidatos por Vaga (CSV)
                </button>
                <button class="btn btn-danger btn-sm" onclick="exportReport('never-hire', 'csv')">
                    <i class="fas fa-download"></i> Nunca Contratar (CSV)
                </button>
            </div>
        </div>
    `;
    
    const reportsTab = document.getElementById('reports');
    reportsTab.insertAdjacentHTML('beforeend', exportHTML);
}

// Atualizar a função loadReports original
async function loadReports() {
    await loadDashboard();
    
    // Criar botões de exportação se não existirem
    if (!document.querySelector('.export-section')) {
        createExportButtons();
    }
}

// Adicionar estilos CSS para o dashboard
const dashboardStyles = `
    .dashboard-metrics {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
        gap: 1rem;
        margin-bottom: 2rem;
    }
    
    .metric-card {
        background: white;
        border-radius: 12px;
        padding: 1.5rem;
        box-shadow: 0 4px 6px rgba(0,0,0,0.07);
        border: 1px solid #e9ecef;
        display: flex;
        align-items: center;
        gap: 1rem;
        transition: transform 0.3s ease;
    }
    
    .metric-card:hover {
        transform: translateY(-2px);
        box-shadow: 0 8px 25px rgba(0,0,0,0.15);
    }
    
    .metric-icon {
        width: 60px;
        height: 60px;
        border-radius: 50%;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        display: flex;
        align-items: center;
        justify-content: center;
        color: white;
        font-size: 1.5rem;
    }
    
    .metric-content {
        flex: 1;
    }
    
    .metric-value {
        font-size: 2rem;
        font-weight: bold;
        color: #2c3e50;
        line-height: 1;
    }
    
    .metric-label {
        font-size: 0.9rem;
        color: #6c757d;
        margin-top: 0.25rem;
    }
    
    .export-section {
        background: white;
        border-radius: 12px;
        padding: 1.5rem;
        box-shadow: 0 4px 6px rgba(0,0,0,0.07);
        border: 1px solid #e9ecef;
        margin-top: 2rem;
    }
    
    .export-section h3 {
        color: #2c3e50;
        margin-bottom: 1rem;
    }
    
    .export-buttons {
        display: flex;
        flex-wrap: wrap;
        gap: 0.5rem;
    }
    
    @media (max-width: 768px) {
        .dashboard-metrics {
            grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
        }
        
        .metric-card {
            padding: 1rem;
        }
        
        .metric-icon {
            width: 50px;
            height: 50px;
            font-size: 1.2rem;
        }
        
        .metric-value {
            font-size: 1.5rem;
        }
        
        .export-buttons {
            flex-direction: column;
        }
    }
`;

// Adicionar estilos ao documento
const dashboardStyleElement = document.createElement('style');
dashboardStyleElement.textContent = dashboardStyles;
document.head.appendChild(dashboardStyleElement);
