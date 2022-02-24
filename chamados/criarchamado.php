<?php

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
			<form method="POST" action="addchamado.php">			
				<div class="form-row">
					<div class="form-group col-md-12">
						<label for="name">Nome</label>
						<input  name="nome"  id="nome" class="form-control" type="text" placeholder="<?php echo $_SESSION['usuarioNome']; echo" "; echo $_SESSION['usuarioSobrenome']; ?>" readonly>
						<input type="hidden" name="id_criado" id="id_criado" value="<?php echo $_SESSION['usuarioId']?>"></input>					
					</div>
					<div class="form-group col-md-12">
						<label for="titulo">Título</label>
						<input name="titulo" id="titulo" class="form-control" type="text" placeholder="Título" required>
					</div>
					<div class="form-group col-md-12">
						<label for="predio">Predio</label>
						<select  name="predio" id="predio" class="form-control predioselecionado" required>
							<option selected>Escolher...</option>				
								<?php do{ ?>
							<option value="<?php echo $predio['id']; ?>"><?php echo $predio['desc_predio']; ?></option>
								<?php }while ($predio = $execute_predio->fetch_assoc()) ?>						
						</select>
					</div>	
					<div class="form-group col-md-12 local">
						<label for="locais">Locais</label>
						<select  name="locais" id="locais" class="form-control  localselecionado" required>
							<option selected value="">Escolher...</option>				
								<?php do{ ?>
							<option value="<?php echo $locais['id']; ?>" class="<?php echo $locais['id_predio']; ?>"><?php echo $locais['local']; ?></option>
								<?php }while ($locais = $execute_locais->fetch_assoc()) ?>						
						</select>
					</div>
					<div class="form-group col-md-12">
						<label for="objetos">Objetos</label>
						<select name="objetos" id="objetos" class="js-example-basic-single form-control" required>
								<?php do{ ?>
							<option value="<?php echo $objetos['id']; ?>" ><?php echo $objetos['objetos']; ?></option>
								<?php }while ($objetos = $execute_objetos->fetch_assoc()) ?>						
						</select>
					</div>
					<div class="form-group col-md-12">
						<label for="descricao">Descrição</label>
						<textarea class="form-control" name="descricao" id="descricao" rows="3" required></textarea>
					</div>
				</div>
				<button type="submit" class="btn btn-primary">Enviar</button><br>
				</form>
				<br>
				</tbody>
		</table>
	</div>
		
	
		
	

<?php include(FOOTER_TEMPLATE); ?>
