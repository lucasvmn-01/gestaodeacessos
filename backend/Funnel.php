<?php
require_once 'config.php';

class Funnel {
    private $conn;

    public function __construct() {
        $this->conn = connectDB();
    }

    public function addFunnelEntry($data) {
        $stmt = $this->conn->prepare("INSERT INTO funil_selecao (id_candidato, id_vaga, etapa) VALUES (?, ?, ?)");
        $stmt->bind_param("iis", $data['id_candidato'], $data['id_vaga'], $data['etapa']);

        if ($stmt->execute()) {
            return $this->conn->insert_id;
        } else {
            return false;
        }
    }

    public function getFunnelEntriesByCandidateAndJob($candidate_id, $job_id) {
        $stmt = $this->conn->prepare("SELECT * FROM funil_selecao WHERE id_candidato = ? AND id_vaga = ? ORDER BY data_atualizacao DESC");
        $stmt->bind_param("ii", $candidate_id, $job_id);
        $stmt->execute();
        $result = $stmt->get_result();
        return $result->fetch_all(MYSQLI_ASSOC);
    }

    public function getFunnelEntryById($id) {
        $stmt = $this->conn->prepare("SELECT * FROM funil_selecao WHERE id_funil = ?");
        $stmt->bind_param("i", $id);
        $stmt->execute();
        $result = $stmt->get_result();
        return $result->fetch_assoc();
    }

    public function updateFunnelEntry($id, $data) {
        $stmt = $this->conn->prepare("UPDATE funil_selecao SET id_candidato = ?, id_vaga = ?, etapa = ? WHERE id_funil = ?");
        $stmt->bind_param("iisi", $data['id_candidato'], $data['id_vaga'], $data['etapa'], $id);

        return $stmt->execute();
    }

    public function deleteFunnelEntry($id) {
        $stmt = $this->conn->prepare("DELETE FROM funil_selecao WHERE id_funil = ?");
        $stmt->bind_param("i", $id);
        return $stmt->execute();
    }

    // Adicionar métodos para relatórios e funil de seleção
    public function getCandidatesByJobAndStage($job_id = null, $stage = null) {
        $query = "SELECT c.nome, c.email, f.etapa, f.data_atualizacao FROM funil_selecao f JOIN candidatos c ON f.id_candidato = c.id_candidato";
        $params = [];
        $types = '';

        if ($job_id && $stage) {
            $query .= " WHERE f.id_vaga = ? AND f.etapa = ?";
            $params = [$job_id, $stage];
            $types = 'is';
        } elseif ($job_id) {
            $query .= " WHERE f.id_vaga = ?";
            $params = [$job_id];
            $types = 'i';
        } elseif ($stage) {
            $query .= " WHERE f.etapa = ?";
            $params = [$stage];
            $types = 's';
        }

        $query .= " ORDER BY f.data_atualizacao DESC";

        $stmt = $this->conn->prepare($query);
        if ($params) {
            $stmt->bind_param($types, ...$params);
        }
        $stmt->execute();
        $result = $stmt->get_result();
        return $result->fetch_all(MYSQLI_ASSOC);
    }

    public function getFunnelOverviewByJob($job_id = null) {
        $query = "SELECT etapa, COUNT(*) as total_candidatos FROM funil_selecao";
        $params = [];
        $types = '';

        if ($job_id) {
            $query .= " WHERE id_vaga = ?";
            $params = [$job_id];
            $types = 'i';
        }

        $query .= " GROUP BY etapa ORDER BY FIELD(etapa, 'Inscrito', 'Triagem', 'Entrevista 1', 'Entrevista 2', 'Oferta', 'Contratado', 'Rejeitado')";

        $stmt = $this->conn->prepare($query);
        if ($params) {
            $stmt->bind_param($types, ...$params);
        }
        $stmt->execute();
        $result = $stmt->get_result();
        return $result->fetch_all(MYSQLI_ASSOC);
    }

    public function __destruct() {
        $this->conn->close();
    }
}

?>
