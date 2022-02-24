<?php

	require_once('../php/connect.php');	
	require_once('../usuarios/functions.php');	
	index();
	include(GESTAO);
	
?>
<?php include(HEADER_TEMPLATE); ?>

<!-- MAIN CONTENT-->

<div class="card-header">
		Abra o <strong>Chamado</strong>
</div>
<br>
	    	
<div class="container">
<?php if (!empty($_SESSION['message'])) : ?>
		<div class="alert alert-<?php echo $_SESSION['type']; ?> alert-dismissible" role="alert">
				<button type="button" class="close" data-dismiss="alert" aria-label="Close"><span aria-hidden="true">&times;</span></button>
				<?php echo $_SESSION['message']; ?>
			</div>
			<?php clear_messages(); ?>
		<?php endif; ?>
			<form method="POST" action="updatechamado.php">

			<?php 
            if(mysqli_connect_errno())
            {
                echo "Falha ao se conectar ao banco de dados $nome_banco";
            }
            $cod = $_GET['id'];
            
            
			
			$sql_ocorrencia = 
			"SELECT 
				ocorrencia.id,
				ocorrencia.titulo_ocorrencia,
				user_criado.nome AS nome_criado,
				user_responsavel.id AS id_responsavel,
				user_responsavel.nome AS nome_responsavel,
				ocorrencia.desc_ocorrencia,
				status.id AS status,
				ocorrencia.comentario,
                ocorrencia.id_local AS id_local, 
                predio.id  AS  predioid,
                ocorrencia.id_objetos,
                ocorrencia.id_criado
			FROM ocorrencia
				LEFT JOIN users user_criado ON user_criado.id = ocorrencia.id_criado 
				LEFT JOIN users user_responsavel ON user_responsavel.id = ocorrencia.id_responsavel
                LEFT JOIN status ON status.id = ocorrencia.id_status
                LEFT JOIN  locais ON locais.id = ocorrencia.id_local
                LEFT JOIN predio ON predio.id = locais.id_predio
            WHERE
                ocorrencia.id = $cod 
                ";
			
			
                $resultado   = mysqli_query($con, $sql_ocorrencia)or die("Error: ".mysqli_error($con));;

               // var_dump($resultado);
               
                    
                    
                while($query = mysqli_fetch_array($resultado))
                {
                    $id = $query["id"];
                    $titulo_ocorrencia = $query["titulo_ocorrencia"];
                    $nome_criado = $query["nome_criado"];
                    $id_responsavel = $query["id_responsavel"];
                    $nome_responsavel = $query["nome_responsavel"];
                    $desc_ocorrencia = $query["desc_ocorrencia"];
                    $statusedit = $query["status"];
                    $comentario = $query["comentario"];
                    $id_local = $query["id_local"];
                    $predioid = $query["predioid"];
                    $id_objetos = $query["id_objetos"];
					$id_criado = $query["id_criado"];
					
	

				
                ?>   
				<div class="form-row">
					<div class="form-group col-md-12">
						<label for="name">Nome</label>
						<input  name="nome"  id="nome" class="form-control" type="text" placeholder="<?php echo $_SESSION['usuarioNome']; echo" "; echo $_SESSION['usuarioSobrenome']; ?>" readonly>
						<input type="hidden" name="id_criado" id="id_criado" value="<?php echo $id_criado ?>"></input>		
                        <input type="hidden" name="id" id="id" value="<?php echo $id ?>"></input>				
					</div>
					<div class="form-group col-md-12">
						<label for="titulo">Título</label>
						<input name="titulo" id="titulo" class="form-control" value="<?php echo $titulo_ocorrencia;?>" type="text" placeholder="Título" required>
					</div>
					<div class="form-group col-md-12">
						<label for="predio">Predio</label>
						<select  name="predio" id="predioedit" class="form-control predioselecionadoedit " required>
							<option >Escolher...</option>				
								<?php do{ ?>
							<option value="<?php echo $predio['id']; ?>" <?php echo   $predio['id'] ==  $predioid ? "selected"  : ""; ?> ><?php echo $predio['desc_predio']; ?></option>
								<?php }while ($predio = $execute_predio->fetch_assoc()) ?>						
						</select>
					</div>	
					<div class="form-group col-md-12 localedit ">
						<label for="locais">Locais</label>
						<select  name="locais" id="locaisedit" class="form-control  " required>
							<option  value="">Escolher...</option>				
								<?php do{ ?>
							<option value="<?php echo $locais['id']; ?>" class="<?php echo $locais['id_predio']; ?>" <?php echo ( $locais['id'] ==  $id_local ? "selected"  : ""); ?>><?php echo $locais['local']; ?> </option>
								<?php }while ($locais = $execute_locais->fetch_assoc()) ?>						
						</select>
					</div>
					<div class="form-group col-md-12">
						<label for="objetos">Objetos</label>
						<select name="objetos" id="objetos" class="js-example-basic-single form-control" required>
								<?php do{ ?>
							<option value="<?php echo $objetos['id']; ?>" <?php  echo $objetos['id'] ==  $id_objetos ? "selected"  : ""; ?>><?php echo $objetos['objetos']; ?></option>
								<?php }while ($objetos = $execute_objetos->fetch_assoc()) ?>						
						</select>
					</div>
                    <div class="form-group col-md-12">
						<label for="status">Status</label>
						<select name="status" id="status" class="js-example-basic-single form-control" required>
								<?php do{ ?>
							<option value="<?php echo $status['id']; ?>" <?php  echo $status['id'] ==  $statusedit ? "selected"  : ""; ?>><?php echo $status['descricao']; ?></option>
								<?php }while ($status = $execute_status->fetch_assoc()) ?>						
						</select>
					</div>
					<div class="form-group col-md-12">
						<label for="descricao">Descrição</label>
						<textarea class="form-control" name="descricao" id="descricao" rows="2" required><?php echo $desc_ocorrencia ?></textarea>
					</div>
					<!-- <div class="form-group col-md-12">
						<label for="descricao">Comentário do Responsável</label>
						<textarea class="form-control" name="comentario" id="comentario" rows="3" required><?php echo $comentario ?></textarea>
					</div> -->

 <?php 
            }
  ?>	


				</div>
				<button type="submit" class="btn btn-primary">Salvar Alteração</button><br>
				</form>
				<br>
				</tbody>
		</table>
	</div>
		
	
		
	

<?php include(FOOTER_TEMPLATE); ?>
