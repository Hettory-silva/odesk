<?php
include('../php/connect.php');

$nome =        $_POST ["nome"];
$titulo =      $_POST ["titulo"];
$predio =      $_POST ["predio"];
$locais =      $_POST ["locais"];
$objetos =     $_POST ["objetos"];
$descricao =   $_POST ["descricao"];
$id_criado =   $_POST ["id_criado"];
$comentario =  $_POST ["comentario"];

$sql_responsavel = "SELECT id_responsavel FROM locais WHERE id = '$locais'";
$resultado = mysqli_query($con, $sql_responsavel);
$dado = mysqli_fetch_array($resultado);

$query = "INSERT INTO ocorrencia (titulo_ocorrencia, id_criado, id_responsavel, desc_ocorrencia, id_objetos, comentario) VALUES ('$titulo', '$id_criado', '$dado[0]', '$descricao', '$objetos', '$comentario')";
$sql_query = mysqli_query($con, $query);

mysqli_close($con);

if ($sql_query == true) {
    echo "<script>";
    echo "window.location.href= 'chamado_lista.php';";
    echo "</script>";
}else{
    echo "<script>";
    echo "alert('Deu Ruim');";
    echo "</script>";
}

?> 