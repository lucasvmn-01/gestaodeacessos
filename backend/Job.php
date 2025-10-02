<?php
require_once 'config.php';

class Job {
    private $conn;

    public function __construct() {
        $this->conn = connectDB();
    }

    public function addJob($data) {
        $stmt = $this->conn->prepare("INSERT INTO vagas (titulo, descricao, status_vaga, data_abertura, data_fechamento, local_vaga, requisitos, salario) VALUES (?, ?, ?, ?, ?, ?, ?, ?)");
        $stmt->bind_param("sssssssd", $data['titulo'], $data['descricao'], $data['status_vaga'], $data['data_abertura'], $data['data_fechamento'], $data['local_vaga'], $data['requisitos'], $data['salario']);

        if ($stmt->execute()) {
            return $this->conn->insert_id;
        } else {
            return false;
        }
    }

    public function getJobs() {
        $result = $this->conn->query("SELECT * FROM vagas");
        return $result->fetch_all(MYSQLI_ASSOC);
    }

    public function getJobById($id) {
        $stmt = $this->conn->prepare("SELECT * FROM vagas WHERE id_vaga = ?");
        $stmt->bind_param("i", $id);
        $stmt->execute();
        $result = $stmt->get_result();
        return $result->fetch_assoc();
    }

    public function updateJob($id, $data) {
        $stmt = $this->conn->prepare("UPDATE vagas SET titulo = ?, descricao = ?, status_vaga = ?, data_abertura = ?, data_fechamento = ?, local_vaga = ?, requisitos = ?, salario = ? WHERE id_vaga = ?");
        $stmt->bind_param("ssssssdsi", $data['titulo'], $data['descricao'], $data['status_vaga'], $data['data_abertura'], $data['data_fechamento'], $data['local_vaga'], $data['requisitos'], $data['salario'], $id);

        return $stmt->execute();
    }

    public function deleteJob($id) {
        $stmt = $this->conn->prepare("DELETE FROM vagas WHERE id_vaga = ?");
        $stmt->bind_param("i", $id);
        return $stmt->execute();
    }

    public function __destruct() {
        $this->conn->close();
    }
}

?>
