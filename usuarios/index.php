<?php
	require_once('functions.php');
	include(GESTAO);
    index();
?>


<?php include(HEADER_TEMPLATE); ?>

<!-- MAIN CONTENT-->

<div class="card-header">
		Lista de <strong>Usuários</strong>

		<?php if ($_SESSION['usuarioNiveisAcessoId'] == 9) {?> 
			<a class="btn btn-primary pull-right" href="add.php"><i class="fa fa-plus"></i></a>
		<?php } ?>
			             
        
	    	<a class="btn btn-default pull-right" href="../usuarios/index.php"><i class="fa fa-refresh"></i> Atualizar</a>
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
	
		
		<table id="example" class="table table-striped table-bordered" style="width:100%">
			<thead>
				<tr style="text-align: center">
					<th scope="col">ID</th>
					<th scope="col" width="10%">Nome</th>
					<th scope="col" >Sobrenome</th>
					<th scope="col">RM</th>
					<th scope="col">Email</th>
					<th class="text-center" scope="col">Nível</th>		
					<th scope="col">Ações</th>
				</tr>
			</thead>
				<tbody>
					<?php
					
					$idSessao = $_SESSION['usuarioId'];
					do { ?>
					<?php 
						// echo $_SESSION['usuarioNome'];
						// echo "<br>usuarioID:";
						// var_dump($idSessao);
						// echo"<br>";
						// echo"sessao:";
						//   var_dump($users['id']); 
						//   echo"<br>";?>
						<tr>
							<td><?php echo $users['id']; ?></td>
							<td><?php echo $users['nome']; ?></td>
							<td><?php echo $users['sobrenome']; ?></td>
							<td><?php echo $users['rm']; ?></td>
							<td><?php echo $users['email']; ?></td>
							<td class="text-center">

							<?php if ($users['nivel'] == "9") {
								echo '<span class="role admin">Admin</span>';
							}elseif ($users['nivel'] == "8") {
								echo '<span class="role member">Responsável</span>';
							}else {
								echo '<span class="role user">Usuário</span>';
							}?>
							</td>
							
							<td style="text-align: center">
								<a href="view.php?id=<?php echo $users['id']; ?>" class="btn btn-sm btn-success"><i class="fa fa-eye"></i></a>
								<?php if ($users['id'] == $idSessao && $_SESSION['usuarioNiveisAcessoId'] == 9) {?> 
									<a href="editadm.php?id=<?php echo $users['id']; ?>" class="btn btn-sm btn-warning"><i class="fa fa-pencil"></i></a>										
									<a href="#" class="btn btn-sm btn-danger" data-toggle="modal" data-target="#delete-modal" data-usuario="<?php echo $users['id']; ?>">
										<i class="fa fa-trash"></i>
									</a>					
								<?php }
								else if($users['id'] == $idSessao){ ?> 
									<a href="edit.php?id=<?php echo $users['id']; ?>" class="btn btn-sm btn-warning"><i class="fa fa-pencil"></i></a>															
								<?php }
								else if($_SESSION['usuarioNiveisAcessoId'] == 9){ ?> 
									<a href="editadm.php?id=<?php echo $users['id']; ?>" class="btn btn-sm btn-warning"><i class="fa fa-pencil"></i></a>
									<a href="#" class="btn btn-sm btn-danger" data-toggle="modal" data-target="#delete-modal" data-usuario="<?php echo $users['id']; ?>">
										<i class="fa fa-trash"></i>
									</a>															
								<?php }?>
								
							</td>
						</tr>
						<?php }while ($users = $execute_users->fetch_assoc()) ?>	
				</tbody>
		</table>
		<br>
	</div>
	</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
</div>


<?php include('modal.php'); ?>		

		
	

<?php include(FOOTER_TEMPLATE); ?>
