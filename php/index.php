	<!DOCTYPE html>

	<?php
		include("connect.php");
		session_start();

		if (!isset($_SESSION["email"]) || !isset($_SESSION["senha"])) {
			header('location: ../login.html');
		}
	?>

	<html>
	<head>
		<title>Index</title>
	</head>
	<body>

		<h3>LOGADO .</h3>
	
	</body>
	</html>