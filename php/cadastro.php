	 <!DOCTYPE html>

	<? php
		include("connect.php");
	?>

	<html lang="pt_br">
	<head>
		<meta charset="utf-8">
		<title>Cadastro</title>
	</head>
	<body>

		<?php

			$p_nome  = ["p_nome"];
			$s_nome	 = ["s_nome"];
			$usuario = ["usuario"];
			$senha	 = ["senha"];
			$email	 = ["email"];

			$insert_user = "INSERT INTO usuario (CD_usuario, p_nome, s_nome, login, senha, email, nivel) VALUES (NULL, '$p_nome', '$s_nome', '$usuario', '$senha', '$email', NULL)";
			mysqli_query(include("connect.php"), $insert_user) or die (mysqli_error(include("connect.php")));

			echo "Cadastro efetuado com sucesso. Clique <a href='login.html>Aqui</a> para fazer login.";
		?>
	
	</body>
	</html>
