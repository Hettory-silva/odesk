<?php 
	require_once('functions.php'); 
?>

<?php include(HEADER_TEMPLATE); ?>

<div class="card-header">
    <strong>Usuário</strong>
</div>
<div class="container">
<?php if (!empty($_SESSION['message'])) : ?>
	<div class="alert alert-<?php echo $_SESSION['type']; ?>"><?php echo $_SESSION['message']; ?></div>
<?php endif; ?>

<br>
<form>
	<fieldset disabled>
		<div class="form-group">
		<label for="disabledTextInput">Nome:</label>
		<input type="text" id="disabledTextInput" class="form-control" placeholder="<?php echo $_SESSION['usuarioNome']; ?>">
		</div>
		<div class="form-group ">
		<label for="disabledTextInput">Nome:</label>
		<input type="text" id="disabledTextInput" class="form-control" placeholder="<?php echo $_SESSION['usuarioSobrenome']; ?>">
		</div>
		<div class="form-group">
		<label for="disabledTextInput">RM:</label>
		<input type="text" id="disabledTextInput" class="form-control" placeholder="<?php echo $_SESSION['usuarioRM']; ?>">
		</div>
		<div class="form-group">
		<label for="disabledTextInput">Email:</label>
		<input type="text" id="disabledTextInput" class="form-control" placeholder="<?php echo $_SESSION['usuarioEmail']; ?>">
		</div>
		</fieldset>

	<div id="actions" class="row">
		<div class="col-md-12">
		<a href="edit.php?id=<?php echo $_SESSION['usuarioId']; ?>" class="btn btn-primary">Editar</a>
		<a href="index.php" class="btn btn-default">Voltar</a>
		</div>
	</div>
<br>
</form>


<?php include(FOOTER_TEMPLATE); ?>