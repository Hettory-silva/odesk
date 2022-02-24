<?php
require_once('../config.php');
require_once(DBAPI);

$usuarios = null;
$usuario = null;

function index() {
	global $usuarios;
	$usuarios = find_all('users');
}


?>



<?php
function add() {
  if (!empty($_POST['users'])) {   
    $usuario = $_POST['users'];   
    save('users', $usuario);
    header('location: index.php');
  }
}
?>

<?php

function edit() {
  
  if (isset($_GET['id'])) {
    $id = $_GET['id'];
    if (isset($_POST['users'])) {
      $usuario = $_POST['users'];
      $usuario["'senha'"] = MD5($_POST['users']["'senha'"]); 
      update('users', $id, $usuario);
      header('location: index.php');
    } else {
      global $usuario;
      $usuario = find('users', $id);
    } 
  } else {
     header('location: index.php');
  }
}
?>
<?php

function view($id = null) {
  global $usuario;
  $usuario = find('users', $id);
}
?>
<?php

function delete($id = null) {
  global $usuario;
  $usuario = remove('users', $id);
  header('location: index.php');
}
