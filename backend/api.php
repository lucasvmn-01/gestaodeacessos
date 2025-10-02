<?php
header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

require_once 'Candidate.php';
require_once 'Job.php';
require_once 'Document.php';
require_once 'Interview.php';
require_once 'Funnel.php';
require_once 'Reports.php';

$method = $_SERVER["REQUEST_METHOD"];
$request = explode("/", trim($_SERVER["PATH_INFO"], "/"));
$input = json_decode(file_get_contents("php://input"), true);

$entity = isset($request[0]) ? $request[0] : "";
$id = isset($request[1]) ? (int)$request[1] : 0;

switch ($entity) {
    case 'candidates':
        $candidate = new Candidate();
        if ($method == 'GET') {
            if ($id) {
                echo json_encode($candidate->getCandidateById($id));
            } else {
                echo json_encode($candidate->getCandidates());
            }
        } elseif ($method == 'POST') {
            $newId = $candidate->addCandidate($input);
            echo json_encode(['success' => $newId !== false, 'id' => $newId]);
        } elseif ($method == 'PUT') {
            echo json_encode(['success' => $candidate->updateCandidate($id, $input)]);
        } elseif ($method == 'DELETE') {
            echo json_encode(['success' => $candidate->deleteCandidate($id)]);
        }
        break;

    case 'jobs':
        $job = new Job();
        if ($method == 'GET') {
            if ($id) {
                echo json_encode($job->getJobById($id));
            } else {
                echo json_encode($job->getJobs());
            }
        } elseif ($method == 'POST') {
            $newId = $job->addJob($input);
            echo json_encode(['success' => $newId !== false, 'id' => $newId]);
        } elseif ($method == 'PUT') {
            echo json_encode(['success' => $job->updateJob($id, $input)]);
        } elseif ($method == 'DELETE') {
            echo json_encode(['success' => $job->deleteJob($id)]);
        }
        break;

    case 'documents':
        $document = new Document();
        if ($method == 'GET') {
            if ($id) {
                echo json_encode($document->getDocumentById($id));
            } elseif (isset($_GET["candidate_id"])) {
                echo json_encode($document->getDocumentsByCandidateId((int)$_GET["candidate_id"]));
            } else {
                echo json_encode([]); // Or handle error
            }
        } elseif ($method == 'POST') {
            $newId = $document->addDocument($input);
            echo json_encode(['success' => $newId !== false, 'id' => $newId]);
        } elseif ($method == 'PUT') {
            echo json_encode(['success' => $document->updateDocument($id, $input)]);
        } elseif ($method == 'DELETE') {
            echo json_encode(['success' => $document->deleteDocument($id)]);
        }
        break;

    case 'interviews':
        $interview = new Interview();
        if ($method == 'GET') {
            if ($id) {
                echo json_encode($interview->getInterviewById($id));
            } elseif (isset($_GET["candidate_id"]) && isset($_GET["job_id"])) {
                echo json_encode($interview->getInterviewsByCandidateAndJob((int)$_GET["candidate_id"], (int)$_GET["job_id"]));
            } else {
                echo json_encode([]); // Or handle error
            }
        } elseif ($method == 'POST') {
            $newId = $interview->addInterview($input);
            echo json_encode(['success' => $newId !== false, 'id' => $newId]);
        } elseif ($method == 'PUT') {
            echo json_encode(['success' => $interview->updateInterview($id, $input)]);
        } elseif ($method == 'DELETE') {
            echo json_encode(['success' => $interview->deleteInterview($id)]);
        }
        break;

    case 'funnel':
        $funnel = new Funnel();
        if ($method == 'GET') {
            if ($id) {
                echo json_encode($funnel->getFunnelEntryById($id));
            } elseif (isset($_GET["candidate_id"]) && isset($_GET["job_id"])) {
                echo json_encode($funnel->getFunnelEntriesByCandidateAndJob((int)$_GET["candidate_id"], (int)$_GET["job_id"]));
            } elseif (isset($_GET["job_id"]) && isset($_GET["stage"])) {
                echo json_encode($funnel->getCandidatesByJobAndStage((int)$_GET["job_id"], $_GET["stage"]));
            } elseif (isset($_GET["job_id_overview"])) {
                echo json_encode($funnel->getFunnelOverviewByJob((int)$_GET["job_id_overview"]));
            } else {
                echo json_encode($funnel->getFunnelOverviewByJob()); // General overview
            }
        } elseif ($method == 'POST') {
            $newId = $funnel->addFunnelEntry($input);
            echo json_encode(['success' => $newId !== false, 'id' => $newId]);
        } elseif ($method == 'PUT') {
            echo json_encode(['success' => $funnel->updateFunnelEntry($id, $input)]);
        } elseif ($method == 'DELETE') {
            echo json_encode(['success' => $funnel->deleteFunnelEntry($id)]);
        }
        break;

    case 'reports':
        $reports = new Reports();
        if ($method == 'GET') {
            $reportType = isset($request[1]) ? $request[1] : 'dashboard';
            
            switch ($reportType) {
                case 'dashboard':
                    echo json_encode($reports->getDashboardMetrics());
                    break;
                case 'candidates-by-job':
                    echo json_encode($reports->getCandidatesByJob());
                    break;
                case 'candidate-status':
                    echo json_encode($reports->getCandidateStatusOverview());
                    break;
                case 'funnel-conversion':
                    $jobId = isset($_GET['job_id']) ? (int)$_GET['job_id'] : null;
                    echo json_encode($reports->getFunnelConversionReport($jobId));
                    break;
                case 'interviews':
                    $startDate = isset($_GET['start_date']) ? $_GET['start_date'] : null;
                    $endDate = isset($_GET['end_date']) ? $_GET['end_date'] : null;
                    echo json_encode($reports->getInterviewsReport($startDate, $endDate));
                    break;
                case 'age-groups':
                    echo json_encode($reports->getCandidatesByAgeGroup());
                    break;
                case 'gender':
                    echo json_encode($reports->getCandidatesByGender());
                    break;
                case 'jobs-status':
                    echo json_encode($reports->getJobsByStatus());
                    break;
                case 'funnel-time':
                    $jobId = isset($_GET['job_id']) ? (int)$_GET['job_id'] : null;
                    echo json_encode($reports->getAverageTimeInFunnel($jobId));
                    break;
                case 'never-hire':
                    echo json_encode($reports->getNeverHireCandidates());
                    break;
                case 'productivity':
                    $period = isset($_GET['period']) ? $_GET['period'] : 'month';
                    echo json_encode($reports->getProductivityReport($period));
                    break;
                default:
                    echo json_encode(['error' => 'Tipo de relatório não encontrado']);
                    break;
            }
        }
        break;

    default:
        echo json_encode(['error' => 'Entidade não encontrada']);
        break;
}

?>
