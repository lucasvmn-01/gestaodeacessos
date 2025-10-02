# Sistema de Gestão de Currículos

Este é um sistema de gestão de currículos baseado em PHP, MySQL, HTML, CSS e JavaScript, projetado para ser executado num ambiente XAMPP.

## Funcionalidades

*   **Gestão de Candidatos:** Cadastro, edição, visualização e exclusão de candidatos com informações detalhadas (nome, CPF, telefone clicável para WhatsApp, email, data de nascimento com cálculo de idade, sexo, local, observações, currículo e foto).
*   **Gestão de Vagas:** Cadastro, edição, visualização e exclusão de vagas com título, descrição, status, datas de abertura/fechamento, local, requisitos e salário.
*   **Gestão de Documentos:** Anexo de múltiplos documentos por candidato.
*   **Gestão de Entrevistas:** Registo de entrevistas com data, tipo, observações e agendamento de próximas entrevistas.
*   **Funil de Seleção:** Visualização e gestão do progresso dos candidatos através de um funil de seleção (Inscrito, Triagem, Entrevista 1, Entrevista 2, Oferta, Contratado, Rejeitado).
*   **Relatórios:** Dashboard com métricas chave e gráficos (candidatos por vaga, status de candidatos, funil de conversão, faixa etária, produtividade) e exportação de dados.
*   **Marcação "Nunca Contratar":** Opção para marcar candidatos que não devem ser considerados no futuro.

## Estrutura do Projeto

```
. (pasta raiz do projeto, ex: curriculum_management)
├── index.html                  // Página principal da interface do utilizador
├── css/
│   └── styles.css              // Estilos CSS da aplicação
├── js/
│   ├── app.js                  // Lógica principal da aplicação (candidatos, vagas, navegação)
│   ├── advanced-features.js    // Lógica para entrevistas, funil e upload de ficheiros
│   └── reports.js              // Lógica para os relatórios e dashboard
├── backend/
│   ├── api.php                 // API RESTful para comunicação com a base de dados
│   ├── config.php              // Configuração da conexão com a base de dados
│   ├── Candidate.php           // Classe para gestão de candidatos
│   ├── Document.php            // Classe para gestão de documentos
│   ├── Funnel.php              // Classe para gestão do funil de seleção
│   ├── Interview.php           // Classe para gestão de entrevistas
│   ├── Job.php                 // Classe para gestão de vagas
│   ├── Reports.php             // Classe para geração de relatórios
│   └── upload.php              // Script para upload de ficheiros
├── uploads/                    // Diretório para armazenar currículos e fotos (criado automaticamente)
└── curriculum_management.sql   // Ficheiro SQL para criação da base de dados e tabelas
```

## Como Instalar e Executar (XAMPP)

Siga os passos abaixo para configurar e executar o sistema no seu ambiente XAMPP:

### 1. Pré-requisitos

*   **XAMPP:** Certifique-se de ter o XAMPP instalado e configurado no seu sistema. Você pode baixá-lo em [https://www.apachefriends.org/pt_br/index.html](https://www.apachefriends.org/pt_br/index.html).

### 2. Configuração da Base de Dados

1.  **Iniciar MySQL:** Abra o painel de controlo do XAMPP e inicie os módulos `Apache` e `MySQL`.
2.  **Aceder ao phpMyAdmin:** Abra o seu navegador e aceda a `http://localhost/phpmyadmin`.
3.  **Criar a Base de Dados:**
    *   No phpMyAdmin, clique em `Bases de dados` no menu superior.
    *   No campo `Criar base de dados`, digite `curriculum_management` e clique em `Criar`.
4.  **Importar o Esquema:**
    *   Selecione a base de dados `curriculum_management` que acabou de criar no painel esquerdo.
    *   Clique na aba `Importar` no menu superior.
    *   Clique em `Escolher ficheiro` e selecione o ficheiro `curriculum_management.sql` localizado na pasta raiz do projeto.
    *   Role para baixo e clique em `Executar`.

    Isso criará todas as tabelas necessárias na sua base de dados.

### 3. Configuração do Projeto Web

1.  **Copiar Ficheiros:** Copie toda a pasta do projeto (ex: `curriculum_management`) para o diretório `htdocs` da sua instalação XAMPP. Por exemplo, se o seu XAMPP estiver instalado em `C:\xampp`, a pasta do projeto deve ficar em `C:\xampp\htdocs\curriculum_management`.
2.  **Verificar Permissões (Opcional, mas recomendado):** Certifique-se de que o diretório `uploads` dentro da pasta do seu projeto tenha permissões de escrita para o servidor web (Apache). No Linux/macOS, pode usar `chmod -R 777 uploads` dentro da pasta do projeto. No Windows, geralmente não é necessário, mas pode verificar as propriedades da pasta.

### 4. Aceder à Aplicação

1.  Abra o seu navegador web.
2.  Aceda a `http://localhost/curriculum_management/index.html` (substitua `curriculum_management` pelo nome da pasta que você copiou para `htdocs`, se for diferente).

Agora você deve ver a interface do sistema de gestão de currículos e poderá começar a utilizá-lo.

## Notas Importantes

*   **Credenciais da Base de Dados:** O ficheiro `backend/config.php` está configurado com as credenciais padrão do XAMPP (`root` sem senha). Se você alterou essas credenciais, precisará atualizar o ficheiro `config.php` de acordo.
*   **Uploads:** Os ficheiros de currículo e fotos serão armazenados na pasta `uploads/` dentro do diretório do projeto.
*   **Segurança:** Este projeto é um exemplo funcional. Para um ambiente de produção, recomenda-se implementar medidas de segurança adicionais, como autenticação de utilizadores, validação de entrada mais robusta e proteção contra SQL Injection e XSS.

---

**Desenvolvido por Manus AI**

