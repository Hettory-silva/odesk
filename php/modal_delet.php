<?php

$sql = "SELECT * FROM usuarios";    

    if($result = $con->query($sql)){
      if($result->num_rows > 0){
        echo "
          <table class='table table-hover'>
            <thead class='thead-dark'>
              <tr>
                <th scope='col'>ID</th>
                <th scope='col'>Nome</th>
                <th scope='col'>Email</th>
                <th scope='col'>RM</th>
                <th scope='col'>Ações</th>
              </tr>";
      
        while($row = $result->fetch_array()){
            echo "
              <tr>
                <td>".$row["id"]."</td>
                <td>".$row["nome"]."</td>
                <td>".$row["email"]."</td>
                <td>".$row["rm"]."</td>
                <td><a href='edit_usuario.php?id=". $row["id"] ."' class='btn btn-primary'class='btn btn-primary'>Editar</a>
                <button type='button' class='btn btn-warning'>Alterar senha</button>
                <a href='php/delet_user.php?id=". $row["id"] ."' class='btn btn-danger' data-confirm='Tem certeza de que deseja excluir o usúario?'>Apagar</a>
                    </td>
                </tr>";
        }
        echo "<tbody></table>";
      } else {
        echo "0 results";
      }
    }
    ?>