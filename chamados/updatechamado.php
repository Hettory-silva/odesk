<?php
include('../php/connect.php');

$id =       $_POST ["id"];
$nome =       $_POST ["nome"];
$titulo =     $_POST ["titulo"];
$predio =     $_POST ["predio"];
$locais =     $_POST ["locais"];
$objetos =    $_POST ["objetos"];
$descricao =  $_POST ["descricao"];
$id_criado =  $_POST ["id_criado"];
$status =  $_POST ["status"];

$sql_responsavel = "SELECT id_responsavel FROM locais WHERE id = '$locais'";
$resultado = mysqli_query($con, $sql_responsavel);
$dado = mysqli_fetch_array($resultado);

$query = "UPDATE ocorrencia SET titulo_ocorrencia = '$titulo', id_responsavel='$dado[0]', desc_ocorrencia='$descricao', id_status='$status', id_local='$locais', id_objetos='$objetos' WHERE id = '$id'";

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