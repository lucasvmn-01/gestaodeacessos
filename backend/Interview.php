<?php
require_once 'config.php';

class Interview {
    private $conn;

    public function __construct() {
        $this->conn = connectDB();
    }

    public function addInterview($data) {
        $stmt = $this->conn->prepare("INSERT INTO entrevistas (id_candidato, id_vaga, data_entrevista, tipo_entrevista, realizada, observacoes_entrevista, proxima_entrevista, data_proxima_entrevista) VALUES (?, ?, ?, ?, ?, ?, ?, ?)");
        $stmt->bind_param("iissbsbs", $data['id_candidato'], $data['id_vaga'], $data['data_entrevista'], $data['tipo_entrevista'], $data['realizada'], $data['observacoes_entrevista'], $data['proxima_entrevista'], $data['data_proxima_entrevista']);

        if ($stmt->execute()) {
            return $this->conn->insert_id;
        } else {
            return false;
        }
    }

    public function getInterviewsByCandidateAndJob($candidate_id, $job_id) {
        $stmt = $this->conn->prepare("SELECT * FROM entrevistas WHERE id_candidato = ? AND id_vaga = ? ORDER BY data_entrevista DESC");
        $stmt->bind_param("ii", $candidate_id, $job_id);
        $stmt->execute();
        $result = $stmt->get_result();
        return $result->fetch_all(MYSQLI_ASSOC);
    }

    public function getInterviewById($id) {
        $stmt = $this->conn->prepare("SELECT * FROM entrevistas WHERE id_entrevista = ?");
        $stmt->bind_param("i", $id);
        $stmt->execute();
        $result = $stmt->get_result();
        return $result->fetch_assoc();
    }

    public function updateInterview($id, $data) {
        $stmt = $this->conn->prepare("UPDATE entrevistas SET id_candidato = ?, id_vaga = ?, data_entrevista = ?, tipo_entrevista = ?, realizada = ?, observacoes_entrevista = ?, proxima_entrevista = ?, data_proxima_entrevista = ? WHERE id_entrevista = ?");
        $stmt->bind_param("iissbsbsi", $data['id_candidato'], $data['id_vaga'], $data['data_entrevista'], $data['tipo_entrevista'], $data['realizada'], $data['observacoes_entrevista'], $data['proxima_entrevista'], $data['data_proxima_entrevista'], $id);

        return $stmt->execute();
    }

    public function deleteInterview($id) {
        $stmt = $this->conn->prepare("DELETE FROM entrevistas WHERE id_entrevista = ?");
        $stmt->bind_param("i", $id);
        return $stmt->execute();
    }

    public function __destruct() {
        $this->conn->close();
    }
}

?>
