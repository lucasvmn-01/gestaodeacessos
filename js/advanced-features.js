// Funcionalidades avançadas para entrevistas e funil de seleção

// Gestão de Entrevistas
let currentInterviewId = null;

function openInterviewModal(candidateId, jobId, interviewId = null) {
    currentInterviewId = interviewId;
    
    // Criar modal dinamicamente se não existir
    if (!document.getElementById('interviewModal')) {
        createInterviewModal();
    }
    
    const modal = document.getElementById('interviewModal');
    const title = document.getElementById('interviewModalTitle');
    const form = document.getElementById('interviewForm');
    
    // Preencher campos ocultos
    document.getElementById('interviewCandidateId').value = candidateId;
    document.getElementById('interviewJobId').value = jobId;
    
    if (interviewId) {
        title.textContent = 'Editar Entrevista';
        loadInterviewData(interviewId);
    } else {
        title.textContent = 'Nova Entrevista';
        form.reset();
        document.getElementById('interviewCandidateId').value = candidateId;
        document.getElementById('interviewJobId').value = jobId;
        // Definir data/hora atual como padrão
        const now = new Date();
        now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
        document.getElementById('interviewDateTime').value = now.toISOString().slice(0, 16);
    }
    
    modal.style.display = 'block';
}

function createInterviewModal() {
    const modalHTML = `
        <div id="interviewModal" class="modal">
            <div class="modal-content">
                <div class="modal-header">
                    <h3 id="interviewModalTitle">Nova Entrevista</h3>
                    <span class="close" onclick="closeInterviewModal()">&times;</span>
                </div>
                <form id="interviewForm">
                    <input type="hidden" id="interviewCandidateId" name="id_candidato">
                    <input type="hidden" id="interviewJobId" name="id_vaga">
                    
                    <div class="form-grid">
                        <div class="form-group">
                            <label for="interviewDateTime">Data e Hora da Entrevista *</label>
                            <input type="datetime-local" id="interviewDateTime" name="data_entrevista" required>
                        </div>
                        <div class="form-group">
                            <label for="interviewType">Tipo de Entrevista</label>
                            <select id="interviewType" name="tipo_entrevista">
                                <option value="Inicial">Inicial</option>
                                <option value="Técnica">Técnica</option>
                                <option value="RH">RH</option>
                                <option value="Final">Final</option>
                                <option value="Dinâmica">Dinâmica</option>
                            </select>
                        </div>
                        <div class="form-group checkbox-group">
                            <label>
                                <input type="checkbox" id="interviewCompleted" name="realizada">
                                Entrevista Realizada
                            </label>
                        </div>
                        <div class="form-group checkbox-group">
                            <label>
                                <input type="checkbox" id="nextInterview" name="proxima_entrevista">
                                Agendar Próxima Entrevista
                            </label>
                        </div>
                    </div>
                    
                    <div class="form-group" id="nextInterviewDateGroup" style="display: none;">
                        <label for="nextInterviewDateTime">Data da Próxima Entrevista</label>
                        <input type="datetime-local" id="nextInterviewDateTime" name="data_proxima_entrevista">
                    </div>
                    
                    <div class="form-group">
                        <label for="interviewObservations">Observações da Entrevista</label>
                        <textarea id="interviewObservations" name="observacoes_entrevista" rows="4" placeholder="Feedback, impressões, pontos importantes..."></textarea>
                    </div>
                    
                    <div class="modal-actions">
                        <button type="button" class="btn btn-secondary" onclick="closeInterviewModal()">Cancelar</button>
                        <button type="submit" class="btn btn-primary">Salvar</button>
                    </div>
                </form>
            </div>
        </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', modalHTML);
    
    // Adicionar event listeners
    document.getElementById('interviewForm').addEventListener('submit', handleInterviewSubmit);
    document.getElementById('nextInterview').addEventListener('change', function() {
        const nextDateGroup = document.getElementById('nextInterviewDateGroup');
        nextDateGroup.style.display = this.checked ? 'block' : 'none';
    });
}

function closeInterviewModal() {
    document.getElementById('interviewModal').style.display = 'none';
    currentInterviewId = null;
}

async function loadInterviewData(interviewId) {
    const interview = await apiRequest(`interviews/${interviewId}`);
    if (interview) {
        document.getElementById('interviewCandidateId').value = interview.id_candidato;
        document.getElementById('interviewJobId').value = interview.id_vaga;
        
        if (interview.data_entrevista) {
            const date = new Date(interview.data_entrevista);
            date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
            document.getElementById('interviewDateTime').value = date.toISOString().slice(0, 16);
        }
        
        document.getElementById('interviewType').value = interview.tipo_entrevista || 'Inicial';
        document.getElementById('interviewCompleted').checked = interview.realizada == 1;
        document.getElementById('nextInterview').checked = interview.proxima_entrevista == 1;
        document.getElementById('interviewObservations').value = interview.observacoes_entrevista || '';
        
        if (interview.data_proxima_entrevista) {
            const nextDate = new Date(interview.data_proxima_entrevista);
            nextDate.setMinutes(nextDate.getMinutes() - nextDate.getTimezoneOffset());
            document.getElementById('nextInterviewDateTime').value = nextDate.toISOString().slice(0, 16);
        }
        
        // Mostrar campo de próxima entrevista se necessário
        const nextDateGroup = document.getElementById('nextInterviewDateGroup');
        nextDateGroup.style.display = interview.proxima_entrevista == 1 ? 'block' : 'none';
    }
}

async function handleInterviewSubmit(event) {
    event.preventDefault();
    
    const formData = new FormData(event.target);
    const interviewData = {};
    
    for (let [key, value] of formData.entries()) {
        if (key === 'realizada' || key === 'proxima_entrevista') {
            interviewData[key] = document.getElementById(key === 'realizada' ? 'interviewCompleted' : 'nextInterview').checked;
        } else {
            interviewData[key] = value;
        }
    }
    
    let result;
    if (currentInterviewId) {
        result = await apiRequest(`interviews/${currentInterviewId}`, 'PUT', interviewData);
    } else {
        result = await apiRequest('interviews', 'POST', interviewData);
    }
    
    if (result && result.success) {
        showNotification('Entrevista salva com sucesso!', 'success');
        closeInterviewModal();
        
        // Atualizar funil se a entrevista foi realizada
        if (interviewData.realizada) {
            updateFunnelStage(interviewData.id_candidato, interviewData.id_vaga, interviewData.tipo_entrevista);
        }
    } else {
        showNotification('Erro ao salvar entrevista', 'error');
    }
}

// Gestão do Funil de Seleção
async function updateFunnelStage(candidateId, jobId, newStage) {
    const funnelData = {
        id_candidato: candidateId,
        id_vaga: jobId,
        etapa: newStage
    };
    
    const result = await apiRequest('funnel', 'POST', funnelData);
    if (result && result.success) {
        loadFunnelData(); // Recarregar dados do funil
    }
}

function createFunnelStageModal() {
    const modalHTML = `
        <div id="funnelStageModal" class="modal">
            <div class="modal-content">
                <div class="modal-header">
                    <h3>Alterar Etapa do Candidato</h3>
                    <span class="close" onclick="closeFunnelStageModal()">&times;</span>
                </div>
                <form id="funnelStageForm">
                    <input type="hidden" id="funnelCandidateId">
                    <input type="hidden" id="funnelJobId">
                    
                    <div class="form-group">
                        <label for="candidateName">Candidato</label>
                        <input type="text" id="funnelCandidateName" readonly>
                    </div>
                    
                    <div class="form-group">
                        <label for="funnelJobTitle">Vaga</label>
                        <input type="text" id="funnelJobTitle" readonly>
                    </div>
                    
                    <div class="form-group">
                        <label for="funnelNewStage">Nova Etapa *</label>
                        <select id="funnelNewStage" name="etapa" required>
                            <option value="Inscrito">Inscrito</option>
                            <option value="Triagem">Triagem</option>
                            <option value="Entrevista 1">Entrevista 1</option>
                            <option value="Entrevista 2">Entrevista 2</option>
                            <option value="Oferta">Oferta</option>
                            <option value="Contratado">Contratado</option>
                            <option value="Rejeitado">Rejeitado</option>
                        </select>
                    </div>
                    
                    <div class="modal-actions">
                        <button type="button" class="btn btn-secondary" onclick="closeFunnelStageModal()">Cancelar</button>
                        <button type="submit" class="btn btn-primary">Atualizar</button>
                    </div>
                </form>
            </div>
        </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', modalHTML);
    document.getElementById('funnelStageForm').addEventListener('submit', handleFunnelStageSubmit);
}

function openFunnelStageModal(candidateId, jobId, candidateName, jobTitle, currentStage) {
    if (!document.getElementById('funnelStageModal')) {
        createFunnelStageModal();
    }
    
    document.getElementById('funnelCandidateId').value = candidateId;
    document.getElementById('funnelJobId').value = jobId;
    document.getElementById('funnelCandidateName').value = candidateName;
    document.getElementById('funnelJobTitle').value = jobTitle;
    document.getElementById('funnelNewStage').value = currentStage;
    
    document.getElementById('funnelStageModal').style.display = 'block';
}

function closeFunnelStageModal() {
    document.getElementById('funnelStageModal').style.display = 'none';
}

async function handleFunnelStageSubmit(event) {
    event.preventDefault();
    
    const candidateId = document.getElementById('funnelCandidateId').value;
    const jobId = document.getElementById('funnelJobId').value;
    const newStage = document.getElementById('funnelNewStage').value;
    
    await updateFunnelStage(candidateId, jobId, newStage);
    closeFunnelStageModal();
    showNotification('Etapa atualizada com sucesso!', 'success');
}

// Funcionalidades de Drag and Drop para o Funil
function enableFunnelDragAndDrop() {
    const stages = document.querySelectorAll('.funnel-stage');
    
    stages.forEach(stage => {
        stage.addEventListener('dragover', handleDragOver);
        stage.addEventListener('drop', handleDrop);
    });
}

function handleDragOver(event) {
    event.preventDefault();
    event.currentTarget.classList.add('drag-over');
}

function handleDrop(event) {
    event.preventDefault();
    event.currentTarget.classList.remove('drag-over');
    
    const candidateData = JSON.parse(event.dataTransfer.getData('text/plain'));
    const newStage = event.currentTarget.dataset.stage;
    
    if (candidateData.currentStage !== newStage) {
        updateFunnelStage(candidateData.candidateId, candidateData.jobId, newStage);
    }
}

function makeCandidateDraggable(element, candidateId, jobId, currentStage) {
    element.draggable = true;
    element.addEventListener('dragstart', function(event) {
        const data = {
            candidateId: candidateId,
            jobId: jobId,
            currentStage: currentStage
        };
        event.dataTransfer.setData('text/plain', JSON.stringify(data));
    });
}

// Melhorar a renderização do funil com candidatos detalhados
async function renderDetailedFunnelStages(jobId = null) {
    const stages = ['Inscrito', 'Triagem', 'Entrevista 1', 'Entrevista 2', 'Oferta', 'Contratado', 'Rejeitado'];
    
    for (const stage of stages) {
        const stageElement = document.querySelector(`[data-stage="${stage}"]`);
        const countElement = stageElement.querySelector('.stage-count');
        const candidatesElement = stageElement.querySelector('.stage-candidates');
        
        // Carregar candidatos para esta etapa
        const endpoint = jobId ? 
            `funnel?job_id=${jobId}&stage=${stage}` : 
            `funnel?stage=${stage}`;
        
        const candidatesData = await apiRequest(endpoint);
        
        if (candidatesData) {
            countElement.textContent = candidatesData.length;
            candidatesElement.innerHTML = '';
            
            candidatesData.forEach(candidate => {
                const candidateElement = document.createElement('div');
                candidateElement.className = 'candidate-item';
                candidateElement.innerHTML = `
                    <div class="candidate-name">${candidate.nome}</div>
                    <div class="candidate-email">${candidate.email}</div>
                    <div class="candidate-actions">
                        <button class="btn btn-sm btn-warning" onclick="openInterviewModal(${candidate.id_candidato}, ${jobId || 'null'})">
                            <i class="fas fa-calendar"></i>
                        </button>
                        <button class="btn btn-sm btn-success" onclick="openFunnelStageModal(${candidate.id_candidato}, ${jobId || 'null'}, '${candidate.nome}', 'Vaga', '${stage}')">
                            <i class="fas fa-arrow-right"></i>
                        </button>
                    </div>
                `;
                
                // Tornar o candidato arrastável
                if (jobId) {
                    makeCandidateDraggable(candidateElement, candidate.id_candidato, jobId, stage);
                }
                
                candidatesElement.appendChild(candidateElement);
            });
        }
    }
    
    // Ativar drag and drop se houver uma vaga selecionada
    if (jobId) {
        enableFunnelDragAndDrop();
    }
}

// Atualizar a função loadFunnelData para usar a versão detalhada
async function loadDetailedFunnelData() {
    const jobId = document.getElementById('funnelJobFilter').value;
    await renderDetailedFunnelStages(jobId);
}

// Funcionalidade de upload de ficheiros
async function uploadFiles(files, fieldName) {
    const formData = new FormData();
    
    if (files.length > 0) {
        for (let i = 0; i < files.length; i++) {
            formData.append(fieldName, files[i]);
        }
        
        try {
            const response = await fetch('backend/upload.php', {
                method: 'POST',
                body: formData
            });
            
            const result = await response.json();
            return result;
        } catch (error) {
            console.error('Erro no upload:', error);
            return { success: false, message: 'Erro na comunicação com o servidor' };
        }
    }
    
    return { success: true, files: {} };
}

// Melhorar o handleCandidateSubmit para incluir uploads
async function handleCandidateSubmitWithUploads(event) {
    event.preventDefault();
    
    const formData = new FormData(event.target);
    const candidateData = {};
    const filesToUpload = {};
    
    // Separar dados do candidato e ficheiros
    for (let [key, value] of formData.entries()) {
        if (key === 'foto' || key === 'curriculo') {
            if (value.size > 0) {
                filesToUpload[key] = value;
            }
        } else if (key === 'nunca_contratar') {
            candidateData[key] = document.getElementById('neverHire').checked;
        } else {
            candidateData[key] = value;
        }
    }
    
    // Fazer upload dos ficheiros primeiro
    if (Object.keys(filesToUpload).length > 0) {
        const uploadFormData = new FormData();
        for (let [key, file] of Object.entries(filesToUpload)) {
            uploadFormData.append(key, file);
        }
        
        const uploadResult = await uploadFiles([...Object.values(filesToUpload)], 'files');
        if (uploadResult.success) {
            // Adicionar caminhos dos ficheiros aos dados do candidato
            if (uploadResult.files.foto) {
                candidateData.foto_path = uploadResult.files.foto;
            }
            if (uploadResult.files.curriculo) {
                candidateData.curriculo_path = uploadResult.files.curriculo;
            }
        } else {
            showNotification('Erro no upload de ficheiros: ' + uploadResult.message, 'error');
            return;
        }
    }
    
    // Salvar dados do candidato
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

// Substituir o event listener original do formulário de candidatos
document.addEventListener('DOMContentLoaded', function() {
    // Remover o event listener original se existir
    const candidateForm = document.getElementById('candidateForm');
    if (candidateForm) {
        candidateForm.removeEventListener('submit', handleCandidateSubmit);
        candidateForm.addEventListener('submit', handleCandidateSubmitWithUploads);
    }
});

// Adicionar estilos CSS para drag and drop
const dragDropStyles = `
    .funnel-stage.drag-over {
        background-color: #e3f2fd;
        border: 2px dashed #2196f3;
    }
    
    .candidate-item {
        cursor: move;
        transition: all 0.3s ease;
    }
    
    .candidate-item:hover {
        background-color: #e9ecef;
        transform: translateY(-2px);
    }
    
    .candidate-item.dragging {
        opacity: 0.5;
    }
    
    .candidate-actions {
        display: flex;
        gap: 0.25rem;
        margin-top: 0.5rem;
    }
    
    .candidate-name {
        font-weight: 500;
        color: #2c3e50;
    }
    
    .candidate-email {
        font-size: 0.8rem;
        color: #6c757d;
        margin-top: 0.25rem;
    }
`;

// Adicionar estilos ao documento
const styleElement = document.createElement('style');
styleElement.textContent = dragDropStyles;
document.head.appendChild(styleElement);
