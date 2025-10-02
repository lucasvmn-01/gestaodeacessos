<?php

function connectDB() {
    $servername = "localhost";
    $username = "root"; // Usuário padrão do XAMPP
    $password = "";     // Senha padrão do XAMPP (geralmente vazia)
    $dbname = "curriculum_management";

    // Criar conexão
    $conn = new mysqli($servername, $username, $password, $dbname);

    // Verificar conexão
    if ($conn->connect_error) {
        die("Conexão falhou: " . $conn->connect_error);
    }
    return $conn;
}

?>
