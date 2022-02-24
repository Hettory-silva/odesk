<?php
    session_start();   
    session_destroy();
    // unset(
    //     $_SESSION['usuarioId'],
    //     $_SESSION['usuarioNome'],
    //     $_SESSION['usuarioRM'],
    //     $_SESSION['usuarioNiveisAcessoId'],
    //     $_SESSION['usuarioEmail'],
    //     $_SESSION['usuarioSobrenome'],
    //     $_SESSION['usuarioIMG']
    // );   
    $_SESSION['logindeslogado'] = "<div class='p-3 mb-2 bg-success text-center text-dark'>Deslogado com sucesso</div>";
    //redirecionar o usuario para a página de login
    header("Location: ../login.php");