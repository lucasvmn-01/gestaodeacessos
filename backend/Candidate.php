<?php
require_once 'config.php';

class Candidate {
    private $conn;

    public function __construct() {
        $this->conn = connectDB();
    }

    public function addCandidate($data) {
        $stmt = $this->conn->prepare("INSERT INTO candidatos (nome, cpf, telefone, email, data_nascimento, sexo, local, observacoes, curriculo_path, foto_path, id_vaga_selecionada, status_candidato, nunca_contratar) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");
        $stmt->bind_param("ssssssssssisb", $data['nome'], $data['cpf'], $data['telefone'], $data['email'], $data['data_nascimento'], $data['sexo'], $data['local'], $data['observacoes'], $data['curriculo_path'], $data['foto_path'], $data['id_vaga_selecionada'], $data['status_candidato'], $data['nunca_contratar']);

        if ($stmt->execute()) {
            return $this->conn->insert_id;
        } else {
            return false;
        }
    }

    public function getCandidates() {
        $result = $this->conn->query("SELECT *, TIMESTAMPDIFF(YEAR, data_nascimento, CURDATE()) AS idade FROM candidatos");
        return $result->fetch_all(MYSQLI_ASSOC);
    }

    public function getCandidateById($id) {
        $stmt = $this->conn->prepare("SELECT *, TIMESTAMPDIFF(YEAR, data_nascimento, CURDATE()) AS idade FROM candidatos WHERE id_candidato = ?");
        $stmt->bind_param("i", $id);
        $stmt->execute();
        $result = $stmt->get_result();
        return $result->fetch_assoc();
    }

    public function updateCandidate($id, $data) {
        $stmt = $this->conn->prepare("UPDATE candidatos SET nome = ?, cpf = ?, telefone = ?, email = ?, data_nascimento = ?, sexo = ?, local = ?, observacoes = ?, curriculo_path = ?, foto_path = ?, id_vaga_selecionada = ?, status_candidato = ?, nunca_contratar = ? WHERE id_candidato = ?");
        $stmt->bind_param("ssssssssssisbi", $data['nome'], $data['cpf'], $data['telefone'], $data['email'], $data['data_nascimento'], $data['sexo'], $data['local'], $data['observacoes'], $data['curriculo_path'], $data['foto_path'], $data['id_vaga_selecionada'], $data['status_candidato'], $data['nunca_contratar'], $id);

        return $stmt->execute();
    }

    public function deleteCandidate($id) {
        $stmt = $this->conn->prepare("DELETE FROM candidatos WHERE id_candidato = ?");
        $stmt->bind_param("i", $id);
        return $stmt->execute();
    }

    public function __destruct() {
        $this->conn->close();
    }
}

?>
