<?php
session_start();
include_once("connect.php");
$id = filter_input(INPUT_GET, 'id', FILTER_SANITIZE_NUMBER_INT);
if(!empty($id)){

    $result_usuario = "DELETE FROM usuarios WHERE id='$id'";
    
    $resultado_usuario = mysqli_query($con, $result_usuario);
    
	if(mysqli_affected_rows($con)){
		$_SESSION['msg'] = "<p style='color:green;'>Usuário apagado com sucesso</p>";
		header("Location: ../tabela_user.php");
	}else{
		
		$_SESSION['msg'] = "<p style='color:red;'>Erro o usuário não foi apagado com sucesso</p>";
		header("Location: ../tabela_user.php");
	}
}else{	
	$_SESSION['msg'] = "<p style='color:red;'>Necessário selecionar um usuário</p>";
	header("Location: ../tabela_user.php");
}
     
?>



