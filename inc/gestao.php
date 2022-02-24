<?php
 include("../php/connect.php"); 

$sql_users = "SELECT * FROM users";
$execute_users = $con->query($sql_users) or die($mysqli->error);
$users = $execute_users->fetch_assoc();
$num_users = $execute_users->num_rows;

$sql_predio = "SELECT * FROM predio ORDER BY 2 ASC";
$execute_predio = $con->query($sql_predio) or die($mysqli->error);
$predio = $execute_predio->fetch_assoc();
$num_predio = $execute_predio->num_rows;

$sql_locais = "SELECT * FROM locais ORDER BY 3 ASC";
$execute_locais = $con->query($sql_locais) or die($mysqli->error);
$locais = $execute_locais->fetch_assoc();
$num_locais = $execute_locais->num_rows;

$sql_objetos = "SELECT * FROM objetos ORDER BY 3 ASC";
$execute_objetos = $con->query($sql_objetos) or die($mysqli->error);
$objetos = $execute_objetos->fetch_assoc();
$num_objetos = $execute_objetos->num_rows;

$sql_status = "SELECT * FROM status ORDER BY 2 ASC";
$execute_status = $con->query($sql_status) or die($mysqli->error);
$status = $execute_status->fetch_assoc();
$num_status = $execute_status->num_rows;


$sql_ocorrencia = 
"SELECT 
    ocorrencia.id,
    ocorrencia.titulo_ocorrencia,
    user_criado.nome AS nome_criado,
    user_responsavel.id AS id_responsavel,
    user_responsavel.nome AS nome_responsavel,
    ocorrencia.desc_ocorrencia,
    status.descricao AS status,
    ocorrencia.comentario
FROM ocorrencia
    LEFT JOIN users user_criado ON user_criado.id = ocorrencia.id_criado 
    LEFT JOIN users user_responsavel ON user_responsavel.id = ocorrencia.id_responsavel
    LEFT JOIN status ON status.id = ocorrencia.id_status";

$execute_ocorrencia = $con->query($sql_ocorrencia) or die($mysqli->error);
$ocorrencia = $execute_ocorrencia->fetch_assoc();
$num_ocorrencia = $execute_ocorrencia->num_rows;


?>
