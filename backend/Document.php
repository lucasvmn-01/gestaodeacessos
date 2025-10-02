<?php
require_once 'config.php';

class Document {
    private $conn;

    public function __construct() {
        $this->conn = connectDB();
    }

    public function addDocument($data) {
        $stmt = $this->conn->prepare("INSERT INTO documentos_candidato (id_candidato, nome_documento, documento_path) VALUES (?, ?, ?)");
        $stmt->bind_param("iss", $data['id_candidato'], $data['nome_documento'], $data['documento_path']);

        if ($stmt->execute()) {
            return $this->conn->insert_id;
        } else {
            return false;
        }
    }

    public function getDocumentsByCandidateId($candidate_id) {
        $stmt = $this->conn->prepare("SELECT * FROM documentos_candidato WHERE id_candidato = ?");
        $stmt->bind_param("i", $candidate_id);
        $stmt->execute();
        $result = $stmt->get_result();
        return $result->fetch_all(MYSQLI_ASSOC);
    }

    public function getDocumentById($id) {
        $stmt = $this->conn->prepare("SELECT * FROM documentos_candidato WHERE id_documento = ?");
        $stmt->bind_param("i", $id);
        $stmt->execute();
        $result = $stmt->get_result();
        return $result->fetch_assoc();
    }

    public function updateDocument($id, $data) {
        $stmt = $this->conn->prepare("UPDATE documentos_candidato SET nome_documento = ?, documento_path = ? WHERE id_documento = ?");
        $stmt->bind_param("ssi", $data['nome_documento'], $data['documento_path'], $id);

        return $stmt->execute();
    }

    public function deleteDocument($id) {
        $stmt = $this->conn->prepare("DELETE FROM documentos_candidato WHERE id_documento = ?");
        $stmt->bind_param("i", $id);
        return $stmt->execute();
    }

    public function __destruct() {
        $this->conn->close();
    }
}

?>
