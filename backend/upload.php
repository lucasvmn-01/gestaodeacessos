<?php
header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {
    exit(0);
}

$uploadDir = '../uploads/';
$allowedTypes = [
    'image' => ['jpg', 'jpeg', 'png', 'gif'],
    'document' => ['pdf', 'doc', 'docx', 'txt']
];

function sanitizeFileName($filename) {
    // Remove caracteres especiais e espaços
    $filename = preg_replace('/[^a-zA-Z0-9._-]/', '_', $filename);
    // Adicionar timestamp para evitar conflitos
    $pathInfo = pathinfo($filename);
    $name = $pathInfo['filename'];
    $extension = isset($pathInfo['extension']) ? $pathInfo['extension'] : '';
    return $name . '_' . time() . ($extension ? '.' . $extension : '');
}

function validateFile($file, $type) {
    global $allowedTypes;
    
    $fileExtension = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));
    
    // Verificar se a extensão é permitida
    if (!in_array($fileExtension, $allowedTypes[$type])) {
        return false;
    }
    
    // Verificar tamanho do ficheiro (máximo 10MB)
    if ($file['size'] > 10 * 1024 * 1024) {
        return false;
    }
    
    return true;
}

if ($_SERVER['REQUEST_METHOD'] == 'POST') {
    $response = ['success' => false, 'message' => '', 'files' => []];
    
    // Verificar se o diretório de upload existe
    if (!is_dir($uploadDir)) {
        mkdir($uploadDir, 0777, true);
    }
    
    // Processar cada ficheiro enviado
    foreach ($_FILES as $fieldName => $file) {
        if ($file['error'] == UPLOAD_ERR_OK) {
            // Determinar o tipo de ficheiro baseado no campo
            $fileType = 'document';
            if (strpos($fieldName, 'foto') !== false || strpos($fieldName, 'photo') !== false) {
                $fileType = 'image';
            }
            
            // Validar ficheiro
            if (!validateFile($file, $fileType)) {
                $response['message'] = "Ficheiro inválido: {$file['name']}";
                continue;
            }
            
            // Gerar nome seguro para o ficheiro
            $safeFileName = sanitizeFileName($file['name']);
            $targetPath = $uploadDir . $safeFileName;
            
            // Mover ficheiro para o diretório de destino
            if (move_uploaded_file($file['tmp_name'], $targetPath)) {
                $response['files'][$fieldName] = $safeFileName;
                $response['success'] = true;
            } else {
                $response['message'] = "Erro ao fazer upload do ficheiro: {$file['name']}";
            }
        } else {
            $response['message'] = "Erro no upload: " . $file['error'];
        }
    }
    
    if ($response['success'] && empty($response['message'])) {
        $response['message'] = 'Ficheiros enviados com sucesso!';
    }
    
    echo json_encode($response);
} else {
    echo json_encode(['success' => false, 'message' => 'Método não permitido']);
}
?>
