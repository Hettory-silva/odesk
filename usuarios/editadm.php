<?php 
  require_once('functions.php'); 
  edit();
?>

<?php include(HEADER_TEMPLATE); ?>

<div class="card-header">Editar <strong>Usuários</strong></div>
<br>
<div class="container">
    <form action="edit.php?id=<?php echo $usuario['id']; ?>" enctype="multipart/form-data" method="POST">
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
        <div class="row">
            <div class="form-group col-md-8">
                <label for="campo3">Email:</label>
                <input type="text" class="form-control" name="users['email']" value="<?php echo $usuario['email']; ?>" />
            </div>
            <div class="form-group col-md-4">
                <label for="campo1">Senha:</label>
                <input type="password" class="form-control" name="users['senha']" placeholder ="Confirme sua senha" required/>
            </div>
            <div class="container">
                <label for="campo3">Foto do perfil:</label>
                <div class="input-group sm-1">
                    <div class="custom-file">
                        <input type="file" class="custom-file-input" name="img" id="img" value="<?php echo $usuario['img']; ?>" aria-describedby="inputGroupFileAddon01" />
                        <label class="custom-file-label" for="inputGroupFile01">Escolher arquivo</label>
                    </div>
                </div>
                <div>
                    <br>
                    <label for="selectnivel">Nivel:</label>
                    <select class="form-control" name="users['nivel']" id="exampleFormControlSelect1">
                        <option value="9">Admin</option>
                        <option value="8">Responsável</option>
                        <option value="1">Usuário</option>
                    </select>
                </div>
            </div>       
        </div>
        <br>
        <div id="actions" class="row">
            <div class="col-md-12">
                <button type="submit" class="btn btn-primary">Salvar</button>
                <a href="index.php" class="btn btn-default">Cancelar</a>
            </div>
        </div>
    </form>
    <br />
</div>



<?php include(FOOTER_TEMPLATE); ?>