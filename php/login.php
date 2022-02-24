
<?php

	include('connect.php');

	// var_dump($con);

	$email	 = $_POST["email"];
	$senha	 = MD5($_POST["senha"]);

	$consulta_user = mysqli_query($con, "SELECT * FROM users WHERE email = '$email' AND senha = '$senha'");

	$linha = mysqli_num_rows($consulta_user);

	if ($linha == 0) {
		echo "Login e/ou senha incorreta. Tente novamente.";
		echo "<script language='javascript'>failed()</script>";
	}else{
		session_start();
		$_SESSION["email"] 	 = $_POST["email"];
		$_SESSION["senha"] 	 = $_POST["senha"];	

		header('location: ../index.html');
	}
?>
