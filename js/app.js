// Configuração da API
const API_BASE_URL = 'backend/api.php';

// Estado global da aplicação
let currentCandidateId = null;
let currentJobId = null;
let candidates = [];
let jobs = [];

// Inicialização da aplicação
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

function initializeApp() {
    setupEventListeners();
    loadCandidates();
    loadJobs();
    loadFunnelData();
}

function setupEventListeners() {
    // Navegação entre abas
    document.querySelectorAll('.nav-tab').forEach(tab => {
        tab.addEventListener('click', function() {
            switchTab(this.dataset.tab);
        });
    });

    // Formulários
    document.getElementById('candidateForm').addEventListener('submit', handleCandidateSubmit);
    document.getElementById('jobForm').addEventListener('submit', handleJobSubmit);

    // Fechar modais ao clicar fora
    window.addEventListener('click', function(event) {
        if (event.target.classList.contains('modal')) {
            event.target.style.display = 'none';
        }
    });
}

// Navegação entre abas
function switchTab(tabName) {
    // Remover classe active de todas as abas
    document.querySelectorAll('.nav-tab').forEach(tab => {
        tab.classList.remove('active');
    });
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.remove('active');
    });

    // Adicionar classe active à aba selecionada
    document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');
    document.getElementById(tabName).classList.add('active');

    // Carregar dados específicos da aba
    switch(tabName) {
        case 'candidates':
            loadCandidates();
            break;
        case 'jobs':
            loadJobs();
            break;
        case 'funnel':
            loadFunnelData();
            break;
        case 'reports':
            loadReports();
            break;
    }
}

// Funções de API
async function apiRequest(endpoint, method = 'GET', data = null) {
    const config = {
        method: method,
        headers: {
            'Content-Type': 'application/json',
        }
    };

    if (data && method !== 'GET') {
        config.body = JSON.stringify(data);
    }

    try {
        const response = await fetch(`${API_BASE_URL}/${endpoint}`, config);
        const result = await response.json();
        return result;
    } catch (error) {
        console.error('Erro na API:', error);
        showNotification('Erro na comunicação com o servidor', 'error');
        return null;
    }
}

// Gestão de Candidatos
async function loadCandidates() {
    const candidatesData = await apiRequest('candidates');
    if (candidatesData) {
        candidates = candidatesData;
        renderCandidatesTable(candidates);
    }
}

function renderCandidatesTable(candidatesData) {
    const tbody = document.getElementById('candidatesTableBody');
    tbody.innerHTML = '';

    candidatesData.forEach(candidate => {
        const row = document.createElement('tr');
        
        // Formatação do telefone para WhatsApp
        const whatsappNumber = candidate.telefone.replace(/\D/g, '');
        const whatsappLink = `https://wa.me/55${whatsappNumber}`;
        
        // Formatação da foto
        const photoSrc = candidate.foto_path ? `uploads/${candidate.foto_path}` : 'https://via.placeholder.com/40x40?text=Foto';
        
        row.innerHTML = `
            <td><img src="${photoSrc}" alt="Foto" onerror="this.src='https://via.placeholder.com/40x40?text=Foto'"></td>
            <td>${candidate.nome}</td>
            <td>${candidate.cpf}</td>
            <td>
                <a href="${whatsappLink}" target="_blank" class="whatsapp-link">
                    <i class="fab fa-whatsapp"></i> ${candidate.telefone}
                </a>
            </td>
            <td><a href="mailto:${candidate.email}">${candidate.email}</a></td>
            <td>${candidate.idade} anos</td>
            <td><span class="status-badge status-${candidate.status_candidato.toLowerCase().replace(' ', '-')}">${candidate.status_candidato}</span></td>
            <td>
                <div class="d-flex gap-1">
                    <button class="btn btn-sm btn-warning" onclick="editCandidate(${candidate.id_candidato})">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-sm btn-success" onclick="viewCandidateDetails(${candidate.id_candidato})">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="btn btn-sm btn-danger" onclick="deleteCandidate(${candidate.id_candidato})">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        `;
        tbody.appendChild(row);
    });
}

function searchCandidates() {
    const searchTerm = document.getElementById('candidateSearch').value.toLowerCase();
    const filteredCandidates = candidates.filter(candidate => 
        candidate.nome.toLowerCase().includes(searchTerm) ||
        candidate.email.toLowerCase().includes(searchTerm) ||
        candidate.cpf.includes(searchTerm)
    );
    renderCandidatesTable(filteredCandidates);
}

function openCandidateModal(candidateId = null) {
    currentCandidateId = candidateId;
    const modal = document.getElementById('candidateModal');
    const title = document.getElementById('candidateModalTitle');
    const form = document.getElementById('candidateForm');
    
    // Carregar vagas para o select
    loadJobsForSelect();
    
    if (candidateId) {
        title.textContent = 'Editar Candidato';
        loadCandidateData(candidateId);
    } else {
        title.textContent = 'Novo Candidato';
        form.reset();
    }
    
    modal.style.display = 'block';
}

function closeCandidateModal() {
    document.getElementById('candidateModal').style.display = 'none';
    currentCandidateId = null;
}

async function loadCandidateData(candidateId) {
    const candidate = await apiRequest(`candidates/${candidateId}`);
    if (candidate) {
        // Preencher formulário com dados do candidato
        document.getElementById('candidateName').value = candidate.nome || '';
        document.getElementById('candidateCPF').value = candidate.cpf || '';
        document.getElementById('candidatePhone').value = candidate.telefone || '';
        document.getElementById('candidateEmail').value = candidate.email || '';
        document.getElementById('candidateBirthDate').value = candidate.data_nascimento || '';
        document.getElementById('candidateGender').value = candidate.sexo || '';
        document.getElementById('candidateLocation').value = candidate.local || '';
        document.getElementById('candidateJob').value = candidate.id_vaga_selecionada || '';
        document.getElementById('candidateStatus').value = candidate.status_candidato || 'Em Análise';
        document.getElementById('candidateObservations').value = candidate.observacoes || '';
        document.getElementById('neverHire').checked = candidate.nunca_contratar == 1;
    }
}

async function handleCandidateSubmit(event) {
    event.preventDefault();
    
    const formData = new FormData(event.target);
    const candidateData = {};
    
    // Converter FormData para objeto
    for (let [key, value] of formData.entries()) {
        if (key === 'nunca_contratar') {
            candidateData[key] = document.getElementById('neverHire').checked;
        } else if (key === 'foto' || key === 'curriculo') {
            // Lidar com uploads de ficheiros (implementar depois)
            continue;
        } else {
            candidateData[key] = value;
        }
    }
    
    let result;
    if (currentCandidateId) {
        result = await apiRequest(`candidates/${currentCandidateId}`, 'PUT', candidateData);
    } else {
        result = await apiRequest('candidates', 'POST', candidateData);
    }
    
    if (result && result.success) {
        showNotification('Candidato salvo com sucesso!', 'success');
        closeCandidateModal();
        loadCandidates();
    } else {
        showNotification('Erro ao salvar candidato', 'error');
    }
}

function editCandidate(candidateId) {
    openCandidateModal(candidateId);
}

function viewCandidateDetails(candidateId) {
    // Implementar visualização detalhada do candidato
    const candidate = candidates.find(c => c.id_candidato == candidateId);
    if (candidate) {
        alert(`Detalhes do Candidato:\n\nNome: ${candidate.nome}\nEmail: ${candidate.email}\nTelefone: ${candidate.telefone}\nIdade: ${candidate.idade} anos\nStatus: ${candidate.status_candidato}`);
    }
}

async function deleteCandidate(candidateId) {
    if (confirm('Tem certeza que deseja excluir este candidato?')) {
        const result = await apiRequest(`candidates/${candidateId}`, 'DELETE');
        if (result && result.success) {
            showNotification('Candidato excluído com sucesso!', 'success');
            loadCandidates();
        } else {
            showNotification('Erro ao excluir candidato', 'error');
        }
    }
}

// Gestão de Vagas
async function loadJobs() {
    const jobsData = await apiRequest('jobs');
    if (jobsData) {
        jobs = jobsData;
        renderJobsTable(jobs);
        loadJobsForFunnelFilter();
    }
}

function renderJobsTable(jobsData) {
    const tbody = document.getElementById('jobsTableBody');
    tbody.innerHTML = '';

    jobsData.forEach(job => {
        const row = document.createElement('tr');
        
        // Formatação do salário
        const salary = job.salario ? `R$ ${parseFloat(job.salario).toLocaleString('pt-BR', {minimumFractionDigits: 2})}` : 'Não informado';
        
        // Formatação da data
        const openDate = new Date(job.data_abertura).toLocaleDateString('pt-BR');
        
        row.innerHTML = `
            <td>${job.titulo}</td>
            <td><span class="status-badge status-${job.status_vaga.toLowerCase().replace(' ', '-')}">${job.status_vaga}</span></td>
            <td>${openDate}</td>
            <td>${job.local_vaga || 'Não informado'}</td>
            <td>${salary}</td>
            <td>
                <div class="d-flex gap-1">
                    <button class="btn btn-sm btn-warning" onclick="editJob(${job.id_vaga})">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-sm btn-success" onclick="viewJobDetails(${job.id_vaga})">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="btn btn-sm btn-danger" onclick="deleteJob(${job.id_vaga})">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        `;
        tbody.appendChild(row);
    });
}

function searchJobs() {
    const searchTerm = document.getElementById('jobSearch').value.toLowerCase();
    const filteredJobs = jobs.filter(job => 
        job.titulo.toLowerCase().includes(searchTerm) ||
        (job.local_vaga && job.local_vaga.toLowerCase().includes(searchTerm))
    );
    renderJobsTable(filteredJobs);
}

function openJobModal(jobId = null) {
    currentJobId = jobId;
    const modal = document.getElementById('jobModal');
    const title = document.getElementById('jobModalTitle');
    const form = document.getElementById('jobForm');
    
    if (jobId) {
        title.textContent = 'Editar Vaga';
        loadJobData(jobId);
    } else {
        title.textContent = 'Nova Vaga';
        form.reset();
        // Definir data de abertura como hoje
        document.getElementById('jobOpenDate').value = new Date().toISOString().split('T')[0];
    }
    
    modal.style.display = 'block';
}

function closeJobModal() {
    document.getElementById('jobModal').style.display = 'none';
    currentJobId = null;
}

async function loadJobData(jobId) {
    const job = await apiRequest(`jobs/${jobId}`);
    if (job) {
        document.getElementById('jobTitle').value = job.titulo || '';
        document.getElementById('jobStatus').value = job.status_vaga || 'Aberta';
        document.getElementById('jobOpenDate').value = job.data_abertura || '';
        document.getElementById('jobCloseDate').value = job.data_fechamento || '';
        document.getElementById('jobLocation').value = job.local_vaga || '';
        document.getElementById('jobSalary').value = job.salario || '';
        document.getElementById('jobDescription').value = job.descricao || '';
        document.getElementById('jobRequirements').value = job.requisitos || '';
    }
}

async function handleJobSubmit(event) {
    event.preventDefault();
    
    const formData = new FormData(event.target);
    const jobData = {};
    
    for (let [key, value] of formData.entries()) {
        jobData[key] = value;
    }
    
    let result;
    if (currentJobId) {
        result = await apiRequest(`jobs/${currentJobId}`, 'PUT', jobData);
    } else {
        result = await apiRequest('jobs', 'POST', jobData);
    }
    
    if (result && result.success) {
        showNotification('Vaga salva com sucesso!', 'success');
        closeJobModal();
        loadJobs();
    } else {
        showNotification('Erro ao salvar vaga', 'error');
    }
}

function editJob(jobId) {
    openJobModal(jobId);
}

function viewJobDetails(jobId) {
    const job = jobs.find(j => j.id_vaga == jobId);
    if (job) {
        const salary = job.salario ? `R$ ${parseFloat(job.salario).toLocaleString('pt-BR', {minimumFractionDigits: 2})}` : 'Não informado';
        alert(`Detalhes da Vaga:\n\nTítulo: ${job.titulo}\nStatus: ${job.status_vaga}\nLocal: ${job.local_vaga || 'Não informado'}\nSalário: ${salary}\nDescrição: ${job.descricao || 'Não informada'}`);
    }
}

async function deleteJob(jobId) {
    if (confirm('Tem certeza que deseja excluir esta vaga?')) {
        const result = await apiRequest(`jobs/${jobId}`, 'DELETE');
        if (result && result.success) {
            showNotification('Vaga excluída com sucesso!', 'success');
            loadJobs();
        } else {
            showNotification('Erro ao excluir vaga', 'error');
        }
    }
}

// Funções auxiliares
async function loadJobsForSelect() {
    const select = document.getElementById('candidateJob');
    select.innerHTML = '<option value="">Selecione uma vaga</option>';
    
    jobs.forEach(job => {
        const option = document.createElement('option');
        option.value = job.id_vaga;
        option.textContent = job.titulo;
        select.appendChild(option);
    });
}

function loadJobsForFunnelFilter() {
    const select = document.getElementById('funnelJobFilter');
    select.innerHTML = '<option value="">Todas as Vagas</option>';
    
    jobs.forEach(job => {
        const option = document.createElement('option');
        option.value = job.id_vaga;
        option.textContent = job.titulo;
        select.appendChild(option);
    });
}

// Funil de Seleção
async function loadFunnelData() {
    const jobId = document.getElementById('funnelJobFilter').value;
    const endpoint = jobId ? `funnel?job_id_overview=${jobId}` : 'funnel';
    
    const funnelData = await apiRequest(endpoint);
    if (funnelData) {
        renderFunnelStages(funnelData);
    }
}

function renderFunnelStages(funnelData) {
    const stages = ['Inscrito', 'Triagem', 'Entrevista 1', 'Entrevista 2', 'Oferta', 'Contratado', 'Rejeitado'];
    
    stages.forEach(stage => {
        const stageElement = document.querySelector(`[data-stage="${stage}"]`);
        const countElement = stageElement.querySelector('.stage-count');
        const candidatesElement = stageElement.querySelector('.stage-candidates');
        
        const stageData = funnelData.find(item => item.etapa === stage);
        const count = stageData ? stageData.total_candidatos : 0;
        
        countElement.textContent = count;
        candidatesElement.innerHTML = ''; // Limpar candidatos anteriores
        
        // Carregar candidatos para esta etapa (implementar se necessário)
    });
}

// Relatórios
async function loadReports() {
    // Implementar carregamento de dados para relatórios
    // Por enquanto, dados fictícios para demonstração
    
    // Gráfico de candidatos por vaga
    const ctx1 = document.getElementById('candidatesPerJobChart');
    if (ctx1) {
        new Chart(ctx1, {
            type: 'bar',
            data: {
                labels: jobs.map(job => job.titulo),
                datasets: [{
                    label: 'Candidatos',
                    data: jobs.map(() => Math.floor(Math.random() * 50) + 1),
                    backgroundColor: 'rgba(102, 126, 234, 0.8)'
                }]
            },
            options: {
                responsive: true,
                scales: {
                    y: {
                        beginAtZero: true
                    }
                }
            }
        });
    }
    
    // Gráfico de status dos candidatos
    const ctx2 = document.getElementById('candidateStatusChart');
    if (ctx2) {
        new Chart(ctx2, {
            type: 'pie',
            data: {
                labels: ['Apto', 'Inapto', 'Em Análise'],
                datasets: [{
                    data: [30, 15, 25],
                    backgroundColor: [
                        'rgba(40, 167, 69, 0.8)',
                        'rgba(220, 53, 69, 0.8)',
                        'rgba(255, 193, 7, 0.8)'
                    ]
                }]
            },
            options: {
                responsive: true
            }
        });
    }
    
    // Gráfico de funil de conversão
    const ctx3 = document.getElementById('funnelConversionChart');
    if (ctx3) {
        new Chart(ctx3, {
            type: 'line',
            data: {
                labels: ['Inscritos', 'Triagem', 'Entrevista 1', 'Entrevista 2', 'Oferta', 'Contratados'],
                datasets: [{
                    label: 'Candidatos',
                    data: [100, 80, 60, 40, 25, 15],
                    borderColor: 'rgba(102, 126, 234, 1)',
                    backgroundColor: 'rgba(102, 126, 234, 0.1)',
                    fill: true
                }]
            },
            options: {
                responsive: true,
                scales: {
                    y: {
                        beginAtZero: true
                    }
                }
            }
        });
    }
}

// Sistema de notificações
function showNotification(message, type = 'info') {
    // Criar elemento de notificação
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
        <span>${message}</span>
        <button onclick="this.parentElement.remove()">&times;</button>
    `;
    
    // Adicionar estilos se não existirem
    if (!document.querySelector('#notification-styles')) {
        const style = document.createElement('style');
        style.id = 'notification-styles';
        style.textContent = `
            .notification {
                position: fixed;
                top: 20px;
                right: 20px;
                padding: 1rem 1.5rem;
                border-radius: 8px;
                color: white;
                display: flex;
                align-items: center;
                gap: 0.5rem;
                z-index: 10000;
                animation: slideIn 0.3s ease;
            }
            .notification-success { background: #28a745; }
            .notification-error { background: #dc3545; }
            .notification-info { background: #17a2b8; }
            .notification button {
                background: none;
                border: none;
                color: white;
                font-size: 1.2rem;
                cursor: pointer;
                margin-left: 1rem;
            }
            @keyframes slideIn {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
        `;
        document.head.appendChild(style);
    }
    
    document.body.appendChild(notification);
    
    // Remover automaticamente após 5 segundos
    setTimeout(() => {
        if (notification.parentElement) {
            notification.remove();
        }
    }, 5000);
}
