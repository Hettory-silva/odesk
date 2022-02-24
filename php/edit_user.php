<?php
session_start();
include_once("connect.php");

$id      = filter_input(INPUT_POST, 'id', FILTER_SANITIZE_NUMBER_INT);
$nome    = filter_input(INPUT_POST, 'nome', FILTER_SANITIZE_STRING);
$email   = filter_input(INPUT_POST, 'email', FILTER_SANITIZE_EMAIL);
$rm      = filter_input(INPUT_POST, 'rm', FILTER_SANITIZE_NUMBER_INT);


$update_user = "UPDATE usuarios SET nome='$nome', email='$email', rm='$rm' WHERE id='$id'";
$resultado_usuario = mysqli_query($con, $update_user);

if(mysqli_affected_rows($con)){
	$_SESSION['msg'] = "<p style='color:green;'>Usuário editado com sucesso</p>";
	header("Location: index.php");
}else{
	$_SESSION['msg'] = "<p style='color:red;'>Usuário não foi editado com sucesso</p>";
	header("Location: ../edit_usuario.php?id=$id");
}
