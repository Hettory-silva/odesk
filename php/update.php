<?php

    include('connect.php');

    $nome   = $_POST['nome'];
    $email  = $_POST['email'];
    $rm     = $_POST['rm'];
    $senha  = md5($_POST['senha']);
    $id     = $_POST['id'];

    $update = "UPDATE usuarios SET nome = '$nome', email = '$email', senha = '$senha' WHERE id = $id";

    if(mysql_query($update,$con)){
            $msg = "Atualizado com sucesso!";
        }else{
            $msg = "Erro ao atualizar!";
        }

?>