<?php
require_once('../config.php');
require_once(DBAPI);

$chamados = null;
$chamados = null;

function index() {
	global $chamados;
	$chamados = find_all('ocorrencia');
}


?>



<?php
function add() {
  if (!empty($_POST['ocorrencia'])) {   
    $chamados = $_POST['ocorrencia'];   
    save('ocorrencia', $chamados);
    header('location: index.php');
  }
}
?>

<?php

function edit() {
  
  if (isset($_GET['id'])) {
    $id = $_GET['id'];
    if (isset($_POST['ocorrencia'])) {
      $chamados = $_POST['ocorrencia'];
      
      update('ocorrencia', $id, $chamados);
      header('location: chamados_lista.php');
    } else {
      global $chamados;
      $chamados = find('ocorrencia', $id);
    } 
  } else {
    header('location: chamado_lista.php');
  }
}
?>
<?php

function view($id = null) {
  global $chamados;
  $chamados = find('users', $id);
}
?>
<?php

function delete($id = null) {
  global $chamados;
  $chamados = remove('ocorrencia', $id);
  header('location: chamado_lista.php');
}
