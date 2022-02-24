<?php
   require_once('../usuarios/functions.php');	
   index();
   include(GESTAO);
?>


<?php include(HEADER_TEMPLATE); ?>

<!-- MAIN CONTENT-->

<div class="card-header">
		Lista de <strong>Ocorrências</strong>

	    	<a class="btn btn-primary pull-right" href="criarchamado.php"><i class="fa fa-plus"></i></a>
	    	<a class="btn btn-default pull-right" href="chamado_lista.php"><i class="fa fa-refresh"></i> Atualizar</a>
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
											<tr style="text-align:center">
												<th scope="col">ID</th>
												<th scope="col" width="15%">Título</th>
												<th scope="col" >Criado por</th>
												<th scope="col">Responsável</th>
												<th scope="col">Descrição</th>
												<th scope="col">Status</th>		
												<th scope="col">Ações</th>
												
												
											</tr>
										</thead>
											<tbody>
													<?php do{ ?>
														<tr>	
															<td><?php echo $ocorrencia['id']; ?></td>
															<td><?php echo $ocorrencia['titulo_ocorrencia']; ?></td>
															<td><?php echo $ocorrencia['nome_criado']; ?></td>
															<td><?php echo $ocorrencia['nome_responsavel']; ?></td>
															<td><?php echo $ocorrencia['desc_ocorrencia']; ?></td>
															<td class="text-center">

														<?php if ($ocorrencia['status'] == "Pendente") {
															echo '<span class="badge badge-danger">Pendente</span>';
														}elseif ($ocorrencia['status'] == "Em Analise") {
															echo '<span class="badge badge-warning">Em Analise</span>';
														}elseif ($ocorrencia['status'] == "Em Andamento") {
															echo '<span class="badge badge-primary">Em Andamento</span>';
														}else {
															echo '<span class="badge badge-success">Concluída</span>';
														}?>
														</td>
															
															
															<td style="text-align: center"><a href="showChamado.php?id=<?php echo $ocorrencia['id']; ?>" class="btn btn-sm btn-success"><i class="fa fa-eye"></i> </a>
															<?php if ($ocorrencia['id_responsavel'] == $_SESSION['usuarioId'] || $_SESSION['usuarioNiveisAcessoId'] == 9) {?> 
																<a href="edit.php?id=<?php echo $ocorrencia['id']; ?>" class="btn btn-sm btn-warning"><i class="fa fa-pencil"></i></a>
																<a href="#" class="btn btn-sm btn-danger" data-toggle="modal" data-target="#delete-ocorrencia" data-usuario="<?php echo $ocorrencia['id']; ?>">
																	<i class="fa fa-trash"></i>
																</a></td>
															<?php }?>
															
														<?php }while ($ocorrencia = $execute_ocorrencia->fetch_assoc()) ?>	
														</td>
													</tr>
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
