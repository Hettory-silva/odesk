<?php

include('connect.php');

$nome   = $_POST['nome'];
$email  = $_POST['email'];
$rm     = $_POST['rm'];
$senha  = md5($_POST['senha']);



$novo_user = "INSERT INTO usuarios (nome, email, rm, senha)
VALUES ('$nome', '$email', '$rm', '$senha');";

$resultado_usuario = mysqli_query($con, $novo_user);

if(mysqli_insert_id($con)){
	$_SESSION['msg'] = "<p style='color:green;'>Usuário cadastrado com sucesso</p>";
	header("Location: ../tabela_user.php");
}else{
	$_SESSION['msg'] = "<p style='color:red;'>Usuário não foi cadastrado com sucesso</p>";
	header("Location: ../register.php");
}



?>