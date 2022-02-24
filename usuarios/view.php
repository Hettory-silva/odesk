<?php 
	require_once('functions.php'); 
	view($_GET['id']);
?>

<?php include(HEADER_TEMPLATE); ?>

<div class="card-header">
    <strong>Usuário: <?php echo $usuario['nome']; ?></strong>
</div>
<div class="container">
<?php if (!empty($_SESSION['message'])) : ?>
	<div class="alert alert-<?php echo $_SESSION['type']; ?>"><?php echo $_SESSION['message']; ?></div>
<?php endif; ?>

<br>
<form>
	<fieldset disabled>
	<div class="row">
            <div class="form-group col-md-5">
                <label for="name">Nome:</label>
                <input type="text" class="form-control" name="users['nome']" value="<?php echo $usuario['nome']; ?>" />
            </div>
            <div class="form-group col-md-4">
                <label for="name">Sobrenome:</label>
                <input type="text" class="form-control" name="users['sobrenome']" value="<?php echo $usuario['sobrenome']; ?>" />
            </div>
            <div class="form-group col-md-3">
                <label for="campo2">RM:</label>
                <input type="number" class="form-control" name="users['rm']" value="<?php echo $usuario['rm']; ?>" />
            </div>
        </div>
		<div class="form-group col-md-3">
                <label for="campo2">RM:</label>
                <input type="number" class="form-control" name="users['email']" value="<?php echo $usuario['email']; ?>" />
            </div>
		
		<div class="form-group">
			<label for="disabledTextInput">Email:</label>
			<input type="text" id="disabledTextInput" name="users['email']" class="form-control" placeholder="<?php echo $usuario['email']; ?>">
		</div>
	</fieldset>
	<div id="actions" class="row">
		<div class="col-md-12">
		<a href="edit.php?id=<?php echo $usuario['id']; ?>" class="btn btn-primary">Editar</a>
		<a href="index.php" class="btn btn-default">Voltar</a>
		</div>
	</div>
	<br>
</form>


<?php include(FOOTER_TEMPLATE); ?>