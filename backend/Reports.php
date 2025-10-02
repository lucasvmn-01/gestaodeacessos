<?php
require_once 'config.php';

class Reports {
    private $conn;

    public function __construct() {
        $this->conn = connectDB();
    }

    // Relatório de candidatos por vaga
    public function getCandidatesByJob() {
        $query = "
            SELECT 
                v.titulo as vaga_titulo,
                v.id_vaga,
                COUNT(c.id_candidato) as total_candidatos,
                SUM(CASE WHEN c.status_candidato = 'Apto' THEN 1 ELSE 0 END) as candidatos_aptos,
                SUM(CASE WHEN c.status_candidato = 'Inapto' THEN 1 ELSE 0 END) as candidatos_inaptos,
                SUM(CASE WHEN c.status_candidato = 'Em Análise' THEN 1 ELSE 0 END) as candidatos_em_analise
            FROM vagas v
            LEFT JOIN candidatos c ON v.id_vaga = c.id_vaga_selecionada
            GROUP BY v.id_vaga, v.titulo
            ORDER BY total_candidatos DESC
        ";
        
        $result = $this->conn->query($query);
        return $result->fetch_all(MYSQLI_ASSOC);
    }

    // Relatório de status geral dos candidatos
    public function getCandidateStatusOverview() {
        $query = "
            SELECT 
                status_candidato,
                COUNT(*) as total,
                ROUND((COUNT(*) * 100.0 / (SELECT COUNT(*) FROM candidatos)), 2) as percentagem
            FROM candidatos
            GROUP BY status_candidato
            ORDER BY total DESC
        ";
        
        $result = $this->conn->query($query);
        return $result->fetch_all(MYSQLI_ASSOC);
    }

    // Relatório do funil de conversão
    public function getFunnelConversionReport($jobId = null) {
        $whereClause = $jobId ? "WHERE f.id_vaga = ?" : "";
        
        $query = "
            SELECT 
                f.etapa,
                COUNT(*) as total_candidatos,
                ROUND((COUNT(*) * 100.0 / (
                    SELECT COUNT(*) FROM funil_selecao f2 
                    " . ($jobId ? "WHERE f2.id_vaga = ?" : "") . "
                )), 2) as percentagem
            FROM funil_selecao f
            $whereClause
            GROUP BY f.etapa
            ORDER BY FIELD(f.etapa, 'Inscrito', 'Triagem', 'Entrevista 1', 'Entrevista 2', 'Oferta', 'Contratado', 'Rejeitado')
        ";
        
        $stmt = $this->conn->prepare($query);
        if ($jobId) {
            $stmt->bind_param("ii", $jobId, $jobId);
        }
        $stmt->execute();
        $result = $stmt->get_result();
        return $result->fetch_all(MYSQLI_ASSOC);
    }

    // Relatório de entrevistas por período
    public function getInterviewsReport($startDate = null, $endDate = null) {
        $whereClause = "";
        $params = [];
        $types = "";
        
        if ($startDate && $endDate) {
            $whereClause = "WHERE DATE(e.data_entrevista) BETWEEN ? AND ?";
            $params = [$startDate, $endDate];
            $types = "ss";
        } elseif ($startDate) {
            $whereClause = "WHERE DATE(e.data_entrevista) >= ?";
            $params = [$startDate];
            $types = "s";
        } elseif ($endDate) {
            $whereClause = "WHERE DATE(e.data_entrevista) <= ?";
            $params = [$endDate];
            $types = "s";
        }
        
        $query = "
            SELECT 
                DATE(e.data_entrevista) as data_entrevista,
                e.tipo_entrevista,
                COUNT(*) as total_entrevistas,
                SUM(CASE WHEN e.realizada = 1 THEN 1 ELSE 0 END) as entrevistas_realizadas,
                SUM(CASE WHEN e.realizada = 0 THEN 1 ELSE 0 END) as entrevistas_agendadas,
                c.nome as candidato_nome,
                v.titulo as vaga_titulo
            FROM entrevistas e
            JOIN candidatos c ON e.id_candidato = c.id_candidato
            JOIN vagas v ON e.id_vaga = v.id_vaga
            $whereClause
            GROUP BY DATE(e.data_entrevista), e.tipo_entrevista, c.nome, v.titulo
            ORDER BY e.data_entrevista DESC
        ";
        
        $stmt = $this->conn->prepare($query);
        if ($params) {
            $stmt->bind_param($types, ...$params);
        }
        $stmt->execute();
        $result = $stmt->get_result();
        return $result->fetch_all(MYSQLI_ASSOC);
    }

    // Relatório de candidatos por faixa etária
    public function getCandidatesByAgeGroup() {
        $query = "
            SELECT 
                CASE 
                    WHEN TIMESTAMPDIFF(YEAR, data_nascimento, CURDATE()) < 25 THEN 'Menos de 25'
                    WHEN TIMESTAMPDIFF(YEAR, data_nascimento, CURDATE()) BETWEEN 25 AND 35 THEN '25-35'
                    WHEN TIMESTAMPDIFF(YEAR, data_nascimento, CURDATE()) BETWEEN 36 AND 45 THEN '36-45'
                    WHEN TIMESTAMPDIFF(YEAR, data_nascimento, CURDATE()) BETWEEN 46 AND 55 THEN '46-55'
                    ELSE 'Mais de 55'
                END as faixa_etaria,
                COUNT(*) as total_candidatos,
                ROUND((COUNT(*) * 100.0 / (SELECT COUNT(*) FROM candidatos)), 2) as percentagem
            FROM candidatos
            GROUP BY faixa_etaria
            ORDER BY total_candidatos DESC
        ";
        
        $result = $this->conn->query($query);
        return $result->fetch_all(MYSQLI_ASSOC);
    }

    // Relatório de candidatos por sexo
    public function getCandidatesByGender() {
        $query = "
            SELECT 
                CASE 
                    WHEN sexo = 'M' THEN 'Masculino'
                    WHEN sexo = 'F' THEN 'Feminino'
                    ELSE 'Outro'
                END as sexo_descricao,
                COUNT(*) as total_candidatos,
                ROUND((COUNT(*) * 100.0 / (SELECT COUNT(*) FROM candidatos)), 2) as percentagem
            FROM candidatos
            GROUP BY sexo
            ORDER BY total_candidatos DESC
        ";
        
        $result = $this->conn->query($query);
        return $result->fetch_all(MYSQLI_ASSOC);
    }

    // Relatório de vagas por status
    public function getJobsByStatus() {
        $query = "
            SELECT 
                status_vaga,
                COUNT(*) as total_vagas,
                ROUND((COUNT(*) * 100.0 / (SELECT COUNT(*) FROM vagas)), 2) as percentagem
            FROM vagas
            GROUP BY status_vaga
            ORDER BY total_vagas DESC
        ";
        
        $result = $this->conn->query($query);
        return $result->fetch_all(MYSQLI_ASSOC);
    }

    // Relatório de tempo médio no funil
    public function getAverageTimeInFunnel($jobId = null) {
        $whereClause = $jobId ? "WHERE f.id_vaga = ?" : "";
        
        $query = "
            SELECT 
                f.etapa,
                AVG(TIMESTAMPDIFF(DAY, f.data_atualizacao, COALESCE(f2.data_atualizacao, CURDATE()))) as dias_medios
            FROM funil_selecao f
            LEFT JOIN funil_selecao f2 ON f.id_candidato = f2.id_candidato 
                AND f.id_vaga = f2.id_vaga 
                AND f2.data_atualizacao > f.data_atualizacao
            $whereClause
            GROUP BY f.etapa
            ORDER BY FIELD(f.etapa, 'Inscrito', 'Triagem', 'Entrevista 1', 'Entrevista 2', 'Oferta', 'Contratado', 'Rejeitado')
        ";
        
        $stmt = $this->conn->prepare($query);
        if ($jobId) {
            $stmt->bind_param("i", $jobId);
        }
        $stmt->execute();
        $result = $stmt->get_result();
        return $result->fetch_all(MYSQLI_ASSOC);
    }

    // Relatório de candidatos com flag "nunca contratar"
    public function getNeverHireCandidates() {
        $query = "
            SELECT 
                c.nome,
                c.email,
                c.telefone,
                c.observacoes,
                c.data_cadastro,
                v.titulo as vaga_titulo
            FROM candidatos c
            LEFT JOIN vagas v ON c.id_vaga_selecionada = v.id_vaga
            WHERE c.nunca_contratar = 1
            ORDER BY c.data_cadastro DESC
        ";
        
        $result = $this->conn->query($query);
        return $result->fetch_all(MYSQLI_ASSOC);
    }

    // Relatório de produtividade (candidatos cadastrados por período)
    public function getProductivityReport($period = 'month') {
        $dateFormat = $period === 'week' ? '%Y-%u' : ($period === 'day' ? '%Y-%m-%d' : '%Y-%m');
        $dateLabel = $period === 'week' ? 'Semana' : ($period === 'day' ? 'Dia' : 'Mês');
        
        $query = "
            SELECT 
                DATE_FORMAT(data_cadastro, '$dateFormat') as periodo,
                COUNT(*) as candidatos_cadastrados
            FROM candidatos
            WHERE data_cadastro >= DATE_SUB(CURDATE(), INTERVAL 6 " . strtoupper($period) . ")
            GROUP BY periodo
            ORDER BY periodo DESC
        ";
        
        $result = $this->conn->query($query);
        return [
            'label' => $dateLabel,
            'data' => $result->fetch_all(MYSQLI_ASSOC)
        ];
    }

    // Dashboard - Métricas principais
    public function getDashboardMetrics() {
        $metrics = [];
        
        // Total de candidatos
        $result = $this->conn->query("SELECT COUNT(*) as total FROM candidatos");
        $metrics['total_candidatos'] = $result->fetch_assoc()['total'];
        
        // Total de vagas
        $result = $this->conn->query("SELECT COUNT(*) as total FROM vagas");
        $metrics['total_vagas'] = $result->fetch_assoc()['total'];
        
        // Vagas abertas
        $result = $this->conn->query("SELECT COUNT(*) as total FROM vagas WHERE status_vaga = 'Aberta'");
        $metrics['vagas_abertas'] = $result->fetch_assoc()['total'];
        
        // Candidatos aptos
        $result = $this->conn->query("SELECT COUNT(*) as total FROM candidatos WHERE status_candidato = 'Apto'");
        $metrics['candidatos_aptos'] = $result->fetch_assoc()['total'];
        
        // Entrevistas agendadas para hoje
        $result = $this->conn->query("SELECT COUNT(*) as total FROM entrevistas WHERE DATE(data_entrevista) = CURDATE() AND realizada = 0");
        $metrics['entrevistas_hoje'] = $result->fetch_assoc()['total'];
        
        // Candidatos contratados este mês
        $result = $this->conn->query("
            SELECT COUNT(*) as total 
            FROM funil_selecao 
            WHERE etapa = 'Contratado' 
            AND MONTH(data_atualizacao) = MONTH(CURDATE()) 
            AND YEAR(data_atualizacao) = YEAR(CURDATE())
        ");
        $metrics['contratados_mes'] = $result->fetch_assoc()['total'];
        
        return $metrics;
    }

    public function __destruct() {
        $this->conn->close();
    }
}

?>
