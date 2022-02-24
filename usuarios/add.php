<?php 
  require_once('functions.php'); 
  add();
 
?>

<?php include(HEADER_TEMPLATE); ?>

<div class="card-header">Adicionar Novo <strong>Usuário</strong></div>
<br />
<div class="container">
    <form action="add.php" enctype="multipart/form-data" method="POST">
        <!-- area de campos do form -->

        <div class="row">
            <div class="form-group col-md-5">
                <label for="name">Nome:</label>
                <input type="text" class="form-control" name="users['nome']" />
            </div>
            <div class="form-group col-md-4">
                <label for="name">Sobrenome:</label>
                <input type="text" class="form-control" name="users['sobrenome']" />
            </div>

            <div class="form-group col-md-3">
                <label for="campo2">RM:</label>
                <input type="number" class="form-control" name="users['rm']" />
            </div>
        </div>

        <div class="row">
            <div class="form-group col-md-8">
                <label for="campo3">Email:</label>
                <input type="text" class="form-control" name="users['email']" />
            </div>
            <div class="form-group col-md-4">
                <label for="campo1">senha:</label>
                <input type="password" class="form-control" name="users['senha']" />
            </div>
        </div>

        <label for="campo3">Foto do perfil:</label>
        <div class="input-group sm-1">
            <div class="custom-file">
                <input type="file" class="custom-file-input" name="img" id="img" aria-describedby="inputGroupFileAddon01" />
                <label class="custom-file-label" for="inputGroupFile01">Escolher arquivo</label>
            </div>
        </div>
        <br />

        <div id="actions" class="row">
            <div class="col-md-12">
                <button type="submit" class="btn btn-primary">Salvar</button>
                <a href="index.php" class="btn btn-default">Cancelar</a>
            </div>
        </div>
        <br />
    </form>
</div>

            

<?php include(FOOTER_TEMPLATE); ?>
<?php //include(JQUERY_TEMPLATE); ?>