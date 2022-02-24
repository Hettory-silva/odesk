<?php
/**
* Sistema de segurança com acesso restrito
*
* Usado para restringir o acesso de certas páginas do seu site
*
* @author Thiago Belem <contato@thiagobelem.net>
* @link http://thiagobelem.net/
*
* @version 1.0
* @package SistemaSeguranca
*/
//  Configurações do Script
// ==============================
$_SG['conectaServidor'] = true;    // Abre uma conexão com o servidor MySQLi?
$_SG['abreSessao'] = true;         // Inicia a sessão com um session_start()?
$_SG['caseSensitive'] = false;     // Usar case-sensitive? Onde 'thiago' é diferente de 'THIAGO'
$_SG['validaSempre'] = false;       // Deseja validar o usuário e a senha a cada carregamento de página?
// Evita que, ao mudar os dados do usuário no banco de dado o mesmo contiue logado.
$_SG['servidor'] = 'localhost';    // Servidor MySQLi
$_SG['usuario'] = 'root';          // Usuário MySQLi
$_SG['senha'] = '';                // Senha MySQLi
$_SG['banco'] = 'laravel';            // Banco de dados MySQLi
$_SG['paginaLogin'] = '../login.php'; // Página de login
$_SG['tabela'] = 'users';       // Nome da tabela onde os usuários são salvos
      // Pagina Inicial
// ==============================
// ======================================
//   ~ Não edite a partir deste ponto ~
// ======================================
// Verifica se precisa fazer a conexão com o MySQLi
if ($_SG['conectaServidor'] == true) {
  $_SG['link'] = mysqli_connect($_SG['servidor'], $_SG['usuario'], $_SG['senha']) or die("MySQLi: Não foi possível conectar-se ao servidor [".$_SG['servidor']."].");
 
  mysqli_select_db($_SG['link'], $_SG['banco']) or die("MySQLi: Não foi possível conectar-se ao banco de dados [".$_SG['banco']."].");
}

// Verifica se precisa iniciar a sessão
if ($_SG['abreSessao'] == true)
  session_start();
/**
* Função que valida um usuário e senha
*
* @param string $usuario - O usuário a ser validado
* @param string $senha - A senha a ser validada
*
* @return bool - Se o usuário foi validado ou não (true/false)
*/

function validaUsuario($usuario, $senha) {
  global $_SG;
  $cS = ($_SG['caseSensitive']) ? 'BINARY' : '';
  
  // Usa a função addslashes para escapar as aspas
  $nusuario = addslashes($usuario);
  $nsenha = addslashes($senha);
  
  // Monta uma consulta SQL (query) para procurar um usuário
  $sql = "SELECT `id`, `nome` FROM `".$_SG['tabela']."`  WHERE  ".$cS." `email` = '".$usuario."' AND ".$cS." `senha` = '".$senha."' LIMIT 1";
  MD5('".$senha."');
  
  $query = mysqli_query($_SG['link'], $sql);
  $resultado = mysqli_fetch_assoc($query);
  var_dump($resultado);
  exit;
  
  // Verifica se encontrou algum registro
  if (empty($resultado)) {
   
    // Nenhum registro foi encontrado => o usuário é inválido
    return false;
  } else {
    // Definimos dois valores na sessão com os dados do usuário
    $_SESSION['usuarioID'] = $resultado['id']; // Pega o valor da coluna 'cod do registro encontrado no MySQLi
    $_SESSION['usuarioName'] = $resultado['nome']; // Pega o valor da coluna 'nome' do registro encontrado no MySQLi
    // Verifica a opção se sempre validar o login
    if ($_SG['validaSempre'] == true) {
      // Definimos dois valores na sessão com os dados do login
      $_SESSION['usuarioLogin'] = $usuario;
      $_SESSION['usuarioSenha'] = $senha;
    }
    return true;
  }
}


/**
* Função que protege uma página
*/
function protegePagina() {
  global $_SG;
  if (!isset($_SESSION['usuarioId']) OR !isset( $_SESSION['usuarioNome'])) {
    // Não há usuário logado, manda pra página de login
    expulsaVisitante();
   
  } else if (!isset($_SESSION['usuarioId']) OR !isset( $_SESSION['usuarioNome'])) {
    // Há usuário logado, verifica se precisa validar o login novamente
   
    if ($_SG['validaSempre'] == true) {
      // Verifica se os dados salvos na sessão batem com os dados do banco de dados
     
    }
  }
}
/**
* Função para expulsar um visitante
*/
function expulsaVisitante() {
  global $_SG;
  // Remove as variáveis da sessão (caso elas existam)
  unset($_SESSION['usuarioID'], $_SESSION['usuarioName'], $_SESSION['usuarioLogin'], $_SESSION['usuarioSenha']);
  // Manda pra tela de login
  header("Location: ".$_SG['paginaLogin']);
}



function log_out(){
		if(isset($_SESSION['usuarioID'])){
			unset($_SESSION['usuarioID']);
			
			if(isset($_COOKIE[session_name()])) {
				setcookie(session_name(), '', time() - 9000);
				session_destroy();
			}
			
		}
	}